import crypto from 'crypto';
import {
  AttemptStatus,
  ProgrammingLanguage,
  SecurityAction,
  SecurityEventType,
} from '@prisma/client';
import { prisma } from '../../config/prisma';
import { redisConnection } from '../../config/redis';
import { AppError } from '../../middleware/errorHandler';
import { AuthTokenPayload } from '../../utils/jwt';
import { enqueueSubmission } from '../submissions/submissions.queue';
import { recalculateAttemptScore } from './assessments.scoring';
import {
  CreateAssessmentInput,
  SaveDraftInput,
  SecurityEventInput,
} from './assessments.schema';

type DraftMap = Record<string, { language: ProgrammingLanguage; code: string; updatedAt?: string }>;

const VIOLATION_EVENT_TYPES = new Set<SecurityEventType>([
  'TAB_SWITCH',
  'WINDOW_BLUR',
  'FULLSCREEN_EXIT',
]);

async function setActiveSessionLock(attemptId: string, token: string, ttlSeconds: number) {
  if (redisConnection.status !== 'ready') return;
  try {
    await redisConnection.set(`exam:session:${attemptId}`, token, 'EX', Math.max(60, ttlSeconds));
  } catch {
    // Non-fatal fallback to DB activeSessionToken
  }
}

async function clearActiveSessionLock(attemptId: string) {
  if (redisConnection.status !== 'ready') return;
  try {
    await redisConnection.del(`exam:session:${attemptId}`);
  } catch {
    // Non-fatal
  }
}

function deterministicShuffle<T>(items: T[], seed: string): T[] {
  const copy = [...items];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  for (let i = copy.length - 1; i > 0; i--) {
    hash = (hash * 1664525 + 1013904223) >>> 0;
    const j = hash % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function computeAttemptDeadline(startedAt: Date, durationMins: number, assessmentEnd: Date): Date {
  const durationDeadline = new Date(startedAt.getTime() + durationMins * 60 * 1000);
  return durationDeadline < assessmentEnd ? durationDeadline : assessmentEnd;
}

function assertAssessmentVisibility(
  assessment: {
    orgId: string | null;
    createdBy: string;
    type: string;
    isIntercollege: boolean;
  },
  user: AuthTokenPayload
) {
  if (user.role === 'ADMIN') return;
  if (assessment.createdBy === user.userId) return;
  if (assessment.type === 'CONTEST' && assessment.isIntercollege) return;
  if (assessment.orgId === null) return;
  if (user.orgId && assessment.orgId === user.orgId) return;
  throw new AppError(403, 'This assessment is restricted to another college or organisation.');
}

export async function listAssessments(user: AuthTokenPayload) {
  const where =
    user.role === 'ADMIN'
      ? { type: 'EXAM' as const }
      : user.orgId
        ? {
            type: 'EXAM' as const,
            OR: [{ orgId: user.orgId }, { orgId: null }, { createdBy: user.userId }],
          }
        : {
            type: 'EXAM' as const,
            OR: [{ orgId: null }, { createdBy: user.userId }],
          };

  const assessments = await prisma.assessment.findMany({
    where,
    orderBy: { startTime: 'desc' },
    include: {
      creator: { select: { id: true, name: true } },
      _count: { select: { problems: true, attempts: true } },
      attempts: {
        where: { userId: user.userId },
        select: {
          id: true,
          status: true,
          totalScore: true,
          violationCount: true,
          submittedAt: true,
        },
      },
    },
  });

  return assessments.map(({ attempts, ...a }) => ({
    ...a,
    myAttempt: attempts[0] ?? null,
  }));
}

export async function createAssessment(input: CreateAssessmentInput, user: AuthTokenPayload) {
  if (input.endTime <= input.startTime) {
    throw new AppError(400, 'End time must be after start time.');
  }

  const problemIds = input.problems.map((p) => p.problemId);
  const foundCount = await prisma.problem.count({ where: { id: { in: problemIds } } });
  if (foundCount !== new Set(problemIds).size) {
    throw new AppError(400, 'One or more selected problems do not exist.');
  }

  return prisma.assessment.create({
    data: {
      title: input.title,
      type: input.type,
      startTime: input.startTime,
      endTime: input.endTime,
      durationMins: input.durationMins,
      randomizeOrder: input.randomizeOrder,
      tabSwitchPolicy: input.tabSwitchPolicy,
      maxStrikes: input.maxStrikes,
      blockExternalPaste: input.blockExternalPaste,
      orgId: user.orgId,
      createdBy: user.userId,
      problems: {
        create: input.problems.map((p, idx) => ({
          problemId: p.problemId,
          maxMarks: p.maxMarks,
          orderIndex: idx,
        })),
      },
    },
    include: {
      problems: {
        include: { problem: { select: { id: true, title: true, slug: true, difficulty: true } } },
        orderBy: { orderIndex: 'asc' },
      },
    },
  });
}

export async function getAssessmentDetails(assessmentId: string, user: AuthTokenPayload) {
  const assessment = await prisma.assessment.findUnique({
    where: { id: assessmentId },
    include: {
      creator: { select: { id: true, name: true } },
      problems: {
        orderBy: { orderIndex: 'asc' },
        include: {
          problem: {
            select: { id: true, title: true, slug: true, difficulty: true, topics: true },
          },
        },
      },
    },
  });

  if (!assessment) {
    throw new AppError(404, 'Assessment not found.');
  }
  assertAssessmentVisibility(assessment, user);
  return assessment;
}

export async function startOrResumeAttempt(assessmentId: string, user: AuthTokenPayload) {
  const userId = user.userId;
  const assessment = await prisma.assessment.findUnique({
    where: { id: assessmentId },
    include: {
      problems: {
        orderBy: { orderIndex: 'asc' },
        include: {
          problem: {
            include: { testCases: { where: { isHidden: false } } },
          },
        },
      },
    },
  });

  if (!assessment) {
    throw new AppError(404, 'Assessment not found.');
  }
  assertAssessmentVisibility(assessment, user);

  const now = new Date();
  if (now < assessment.startTime) {
    throw new AppError(403, 'Assessment has not started yet.');
  }

  let attempt = await prisma.assessmentAttempt.findUnique({
    where: { assessmentId_userId: { assessmentId, userId } },
  });

  if (attempt && attempt.status !== 'IN_PROGRESS') {
    throw new AppError(403, `Assessment already closed (${attempt.status}).`);
  }

  if (!attempt) {
    if (now > assessment.endTime) {
      throw new AppError(403, 'Assessment submission window has closed.');
    }
    const token = crypto.randomUUID();
    attempt = await prisma.assessmentAttempt.create({
      data: {
        assessmentId,
        userId,
        activeSessionToken: token,
      },
    });
  } else {
    const deadline = computeAttemptDeadline(
      attempt.startedAt,
      assessment.durationMins,
      assessment.endTime
    );
    if (now > deadline) {
      await finalizeAttempt(attempt.id, 'EXPIRED', 'TIME_UP');
      throw new AppError(403, 'Assessment time limit has expired.');
    }

    const refreshedToken = crypto.randomUUID();
    attempt = await prisma.assessmentAttempt.update({
      where: { id: attempt.id },
      data: { activeSessionToken: refreshedToken },
    });
  }

  const deadline = computeAttemptDeadline(
    attempt.startedAt,
    assessment.durationMins,
    assessment.endTime
  );
  const secondsLeft = Math.max(0, Math.floor((deadline.getTime() - now.getTime()) / 1000));
  await setActiveSessionLock(attempt.id, attempt.activeSessionToken!, secondsLeft + 60);

  const orderedProblems = assessment.randomizeOrder
    ? deterministicShuffle(assessment.problems, attempt.id)
    : assessment.problems;

  return {
    assessment: {
      id: assessment.id,
      title: assessment.title,
      type: assessment.type,
      durationMins: assessment.durationMins,
      tabSwitchPolicy: assessment.tabSwitchPolicy,
      maxStrikes: assessment.maxStrikes,
      blockExternalPaste: assessment.blockExternalPaste,
    },
    attempt: {
      id: attempt.id,
      status: attempt.status,
      startedAt: attempt.startedAt,
      deadline,
      secondsLeft,
      violationCount: attempt.violationCount,
      sessionToken: attempt.activeSessionToken,
      draftCodeJson: (attempt.draftCodeJson as DraftMap | null) ?? {},
    },
    problems: orderedProblems.map((ap) => ({
      maxMarks: ap.maxMarks,
      id: ap.problem.id,
      title: ap.problem.title,
      slug: ap.problem.slug,
      descriptionMd: ap.problem.descriptionMd,
      difficulty: ap.problem.difficulty,
      topics: ap.problem.topics,
      starterCodeJson: ap.problem.starterCodeJson,
      sqlSeedScript: ap.problem.sqlSeedScript,
      isSqlProblem: Boolean(ap.problem.sqlSeedScript),
      timeLimitMs: ap.problem.timeLimitMs,
      memoryLimitKb: ap.problem.memoryLimitKb,
      sampleTestCases: ap.problem.testCases,
    })),
  };
}

export async function saveAttemptDraft(
  attemptId: string,
  userId: string,
  input: SaveDraftInput
) {
  const attempt = await prisma.assessmentAttempt.findUnique({
    where: { id: attemptId },
    include: { assessment: true },
  });

  if (!attempt || attempt.userId !== userId) {
    throw new AppError(404, 'Attempt not found.');
  }
  if (attempt.status !== 'IN_PROGRESS') {
    throw new AppError(403, 'Attempt is already closed.');
  }
  if (input.sessionToken && attempt.activeSessionToken !== input.sessionToken) {
    throw new AppError(409, 'Another session took over this exam attempt.');
  }

  const deadline = computeAttemptDeadline(
    attempt.startedAt,
    attempt.assessment.durationMins,
    attempt.assessment.endTime
  );
  if (new Date() > deadline) {
    await finalizeAttempt(attempt.id, 'EXPIRED', 'TIME_UP');
    throw new AppError(403, 'Assessment time expired and was auto-submitted.');
  }

  const currentDrafts = ((attempt.draftCodeJson as DraftMap | null) ?? {}) as DraftMap;
  const updatedDrafts: DraftMap = {
    ...currentDrafts,
    [input.problemId]: {
      language: input.language,
      code: input.code,
      updatedAt: new Date().toISOString(),
    },
  };

  await prisma.assessmentAttempt.update({
    where: { id: attempt.id },
    data: { draftCodeJson: updatedDrafts },
  });

  return { savedAt: new Date().toISOString() };
}

export async function recordSecurityEvent(
  attemptId: string,
  userId: string,
  input: SecurityEventInput
) {
  const attempt = await prisma.assessmentAttempt.findUnique({
    where: { id: attemptId },
    include: { assessment: true },
  });

  if (!attempt || attempt.userId !== userId) {
    throw new AppError(404, 'Attempt not found.');
  }
  if (attempt.status !== 'IN_PROGRESS') {
    return {
      actionTaken: 'RECORDED' as SecurityAction,
      violationCount: attempt.violationCount,
      maxStrikes: attempt.assessment.maxStrikes,
      policy: attempt.assessment.tabSwitchPolicy,
      autoSubmitted: true,
      message: 'Attempt is already closed.',
    };
  }

  const isFocusViolation = VIOLATION_EVENT_TYPES.has(input.eventType);
  let nextViolationCount = attempt.violationCount;
  let actionTaken: SecurityAction = 'FLAGGED';
  let shouldAutoSubmit = false;
  let message = 'Behavioural signal recorded.';

  if (isFocusViolation) {
    nextViolationCount += 1;
    const policy = attempt.assessment.tabSwitchPolicy;

    if (policy === 'AUTO_SUBMIT_IMMEDIATE') {
      actionTaken = 'AUTO_SUBMITTED';
      shouldAutoSubmit = true;
      message = 'Strict policy active: exam auto-submitted due to leaving exam focus.';
    } else if (policy === 'STRIKE_LIMIT') {
      if (nextViolationCount >= attempt.assessment.maxStrikes) {
        actionTaken = 'AUTO_SUBMITTED';
        shouldAutoSubmit = true;
        message = `Strike limit (${attempt.assessment.maxStrikes}) reached: exam auto-submitted.`;
      } else {
        actionTaken = nextViolationCount === 1 ? 'WARNED' : 'RECORDED';
        message =
          nextViolationCount === 1
            ? `Warning (1/${attempt.assessment.maxStrikes}): stay inside the exam window.`
            : `Violation recorded (${nextViolationCount}/${attempt.assessment.maxStrikes}).`;
      }
    } else {
      // WARN_AND_LOG default: warning on 1st violation, record subsequent, no auto-submit
      actionTaken = nextViolationCount === 1 ? 'WARNED' : 'RECORDED';
      message =
        nextViolationCount === 1
          ? 'Warning: Please stay on the exam tab. Further tab switches will be recorded for faculty review.'
          : `Tab/focus event #${nextViolationCount} recorded for faculty review.`;
    }
  } else if (input.eventType === 'EXTERNAL_PASTE') {
    actionTaken = attempt.assessment.blockExternalPaste ? 'BLOCKED' : 'RECORDED';
    message = 'Paste activity logged.';
  } else {
    actionTaken = 'FLAGGED';
  }

  await prisma.$transaction([
    prisma.securityEvent.create({
      data: {
        attemptId: attempt.id,
        eventType: input.eventType,
        actionTaken,
        metadataJson: (input.metadata ?? {}) as Record<string, never>,
      },
    }),
    prisma.assessmentAttempt.update({
      where: { id: attempt.id },
      data: { violationCount: nextViolationCount },
    }),
  ]);

  if (shouldAutoSubmit) {
    await finalizeAttempt(
      attempt.id,
      'AUTO_SUBMITTED_VIOLATION',
      input.eventType,
      input.drafts as DraftMap | undefined
    );
  }

  return {
    actionTaken,
    violationCount: nextViolationCount,
    maxStrikes: attempt.assessment.maxStrikes,
    policy: attempt.assessment.tabSwitchPolicy,
    autoSubmitted: shouldAutoSubmit,
    message,
  };
}

export async function finalizeAttempt(
  attemptId: string,
  status: Extract<AttemptStatus, 'SUBMITTED' | 'AUTO_SUBMITTED_VIOLATION' | 'EXPIRED'>,
  reason?: string,
  flushedDrafts?: DraftMap
) {
  const attempt = await prisma.assessmentAttempt.findUnique({
    where: { id: attemptId },
    include: {
      assessment: {
        include: {
          problems: {
            include: {
              problem: { select: { _count: { select: { testCases: true } } } },
            },
          },
        },
      },
      submissions: true,
    },
  });

  if (!attempt) {
    throw new AppError(404, 'Attempt not found.');
  }
  if (attempt.status !== 'IN_PROGRESS') {
    return attempt;
  }

  const mergedDrafts: DraftMap = {
    ...((attempt.draftCodeJson as DraftMap | null) ?? {}),
    ...(flushedDrafts ?? {}),
  };

  const updated = await prisma.assessmentAttempt.update({
    where: { id: attempt.id },
    data: {
      status,
      terminationReason: reason ?? null,
      submittedAt: new Date(),
      activeSessionToken: null,
      draftCodeJson: mergedDrafts,
    },
  });

  await clearActiveSessionLock(attempt.id);

  // Queue evaluation for drafted problems that do not yet have a submission in this attempt
  const alreadySubmittedProblems = new Set(attempt.submissions.map((s) => s.problemId));
  for (const ap of attempt.assessment.problems) {
    const draft = mergedDrafts[ap.problemId];
    if (draft && draft.code.trim() && !alreadySubmittedProblems.has(ap.problemId)) {
      const sub = await prisma.submission.create({
        data: {
          userId: attempt.userId,
          problemId: ap.problemId,
          attemptId: attempt.id,
          language: draft.language,
          sourceCode: draft.code,
          verdict: 'PENDING',
          totalCount: ap.problem._count.testCases,
        },
      });
      await enqueueSubmission(sub.id);
    }
  }

  await recalculateAttemptScore(attempt.id);
  return updated;
}

export async function getAssessmentReport(assessmentId: string, user: AuthTokenPayload) {
  const assessment = await prisma.assessment.findUnique({
    where: { id: assessmentId },
    include: {
      problems: {
        include: { problem: { select: { id: true, title: true } } },
        orderBy: { orderIndex: 'asc' },
      },
      attempts: {
        orderBy: [{ totalScore: 'desc' }, { submittedAt: 'asc' }],
        include: {
          user: { select: { id: true, name: true, email: true } },
          securityEvents: { orderBy: { serverTimestamp: 'asc' } },
          submissions: {
            select: {
              id: true,
              problemId: true,
              language: true,
              verdict: true,
              score: true,
              createdAt: true,
            },
          },
        },
      },
    },
  });

  if (!assessment) {
    throw new AppError(404, 'Assessment not found.');
  }
  if (user.role !== 'ADMIN' && assessment.createdBy !== user.userId) {
    throw new AppError(403, 'Only the assessment creator or an admin can view this report.');
  }

  return assessment;
}

function escapeCsv(value: string | number | null | undefined): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function exportAssessmentCsv(assessmentId: string, user: AuthTokenPayload) {
  const report = await getAssessmentReport(assessmentId, user);
  const header = [
    'Student Name',
    'Email',
    'Status',
    'Total Score',
    'Violation Count',
    'Termination Reason',
    'Started At',
    'Submitted At',
  ].join(',');

  const rows = report.attempts.map((a) =>
    [
      escapeCsv(a.user.name),
      escapeCsv(a.user.email),
      escapeCsv(a.status),
      escapeCsv(a.totalScore),
      escapeCsv(a.violationCount),
      escapeCsv(a.terminationReason ?? ''),
      escapeCsv(a.startedAt.toISOString()),
      escapeCsv(a.submittedAt?.toISOString() ?? ''),
    ].join(',')
  );

  return {
    filename: `${report.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-results.csv`,
    csv: [header, ...rows].join('\n'),
  };
}
