import { Verdict } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { getIO } from '../../config/socket';
import { AppError } from '../../middleware/errorHandler';
import { AuthTokenPayload } from '../../utils/jwt';
import { recalculateAttemptScore } from '../assessments/assessments.scoring';
import { broadcastContestLeaderboardForAttempt } from '../contests/contests.scoring';
import { recordAcceptedSolveStats } from '../practice/practice.service';
import { executeTestCase } from './runners';
import { enqueueSubmission } from './submissions.queue';
import { RunCodeInput, SubmitCodeInput } from './submissions.schema';

async function assertProblemRunAccess(
  problem: { id: string; isPublic: boolean; createdBy: string },
  user: AuthTokenPayload,
  attemptId?: string
) {
  if (attemptId) {
    const attempt = await prisma.assessmentAttempt.findUnique({
      where: { id: attemptId },
      include: { assessment: { include: { problems: true } } },
    });
    if (!attempt || attempt.userId !== user.userId) {
      throw new AppError(404, 'Assessment attempt not found.');
    }
    if (attempt.status !== 'IN_PROGRESS') {
      throw new AppError(403, 'Assessment attempt is already closed.');
    }
    const durationDeadline = new Date(
      attempt.startedAt.getTime() + attempt.assessment.durationMins * 60 * 1000
    );
    const hardDeadline =
      durationDeadline < attempt.assessment.endTime ? durationDeadline : attempt.assessment.endTime;
    if (new Date() > hardDeadline) {
      throw new AppError(403, 'Assessment time limit has expired.');
    }
    const belongsToExam = attempt.assessment.problems.some((ap) => ap.problemId === problem.id);
    if (!belongsToExam) {
      throw new AppError(403, 'This problem is not part of your active assessment.');
    }
    return;
  }

  if (!problem.isPublic && user.role !== 'ADMIN' && problem.createdBy !== user.userId) {
    throw new AppError(403, 'This problem is private to an assessment.');
  }
}

export async function runCode(input: RunCodeInput, user: AuthTokenPayload) {
  let timeLimitMs = 2000;
  let memoryLimitKb = 262144;
  let sqlSeedScript: string | null = null;
  let sampleCases: Array<{ id: string; input: string; expectedOutput: string }> = [];

  if (input.problemId) {
    const problem = await prisma.problem.findUnique({
      where: { id: input.problemId },
      include: { testCases: { where: { isHidden: false } } },
    });
    if (!problem) {
      throw new AppError(404, 'Problem not found.');
    }
    await assertProblemRunAccess(problem, user, input.attemptId);
    timeLimitMs = problem.timeLimitMs;
    memoryLimitKb = problem.memoryLimitKb;
    sqlSeedScript = problem.sqlSeedScript;
    sampleCases = problem.testCases;
  }

  if (input.customInput !== undefined) {
    const result = await executeTestCase({
      language: input.language,
      sourceCode: input.sourceCode,
      stdin: input.customInput,
      sqlSeedScript,
      timeLimitMs,
      memoryLimitKb,
    });
    return {
      mode: 'custom',
      results: [{ input: input.customInput, ...result }],
    };
  }

  if (sampleCases.length === 0) {
    const result = await executeTestCase({
      language: input.language,
      sourceCode: input.sourceCode,
      stdin: '',
      sqlSeedScript,
      timeLimitMs,
      memoryLimitKb,
    });
    return {
      mode: 'custom',
      results: [{ input: '', ...result }],
    };
  }

  const results = [];
  for (const tc of sampleCases) {
    const res = await executeTestCase({
      language: input.language,
      sourceCode: input.sourceCode,
      stdin: tc.input,
      expectedOutput: tc.expectedOutput,
      sqlSeedScript,
      timeLimitMs,
      memoryLimitKb,
    });
    results.push({
      testCaseId: tc.id,
      input: tc.input,
      expectedOutput: tc.expectedOutput,
      ...res,
    });
  }

  return { mode: 'samples', results };
}

export async function createSubmission(input: SubmitCodeInput, user: AuthTokenPayload) {
  const problem = await prisma.problem.findUnique({
    where: { id: input.problemId },
    include: { _count: { select: { testCases: true } } },
  });

  if (!problem) {
    throw new AppError(404, 'Problem not found.');
  }

  if (problem._count.testCases === 0) {
    throw new AppError(400, 'This problem has no test cases configured.');
  }

  await assertProblemRunAccess(problem, user, input.attemptId);

  const submission = await prisma.submission.create({
    data: {
      userId: user.userId,
      problemId: input.problemId,
      attemptId: input.attemptId ?? null,
      language: input.language,
      sourceCode: input.sourceCode,
      verdict: 'PENDING',
      totalCount: problem._count.testCases,
    },
  });

  await enqueueSubmission(submission.id);
  return submission;
}

export async function processSubmission(submissionId: string) {
  const submission = await prisma.submission.findUnique({
    where: { id: submissionId },
    include: {
      problem: {
        include: { testCases: true },
      },
    },
  });

  if (!submission) return;

  const io = getIO();
  const emitUpdate = (payload: Record<string, unknown>) => {
    io?.to(`user:${submission.userId}`).emit('submission:update', {
      submissionId: submission.id,
      problemId: submission.problemId,
      ...payload,
    });
  };

  await prisma.submission.update({
    where: { id: submission.id },
    data: { verdict: 'RUNNING' },
  });
  emitUpdate({ verdict: 'RUNNING' });

  let passedCount = 0;
  let totalMarks = 0;
  let earnedMarks = 0;
  let maxRuntimeMs = 0;
  let maxMemoryKb = 0;
  let finalVerdict: Verdict = 'ACCEPTED';

  for (const tc of submission.problem.testCases) {
    totalMarks += tc.marksWeight;
    const res = await executeTestCase({
      language: submission.language,
      sourceCode: submission.sourceCode,
      stdin: tc.input,
      expectedOutput: tc.expectedOutput,
      sqlSeedScript: submission.problem.sqlSeedScript,
      timeLimitMs: submission.problem.timeLimitMs,
      memoryLimitKb: submission.problem.memoryLimitKb,
    });

    maxRuntimeMs = Math.max(maxRuntimeMs, res.runtimeMs);
    maxMemoryKb = Math.max(maxMemoryKb, res.memoryKb);

    if (res.passed) {
      passedCount += 1;
      earnedMarks += tc.marksWeight;
    } else if (finalVerdict === 'ACCEPTED') {
      finalVerdict = res.verdict;
      if (res.verdict === 'CE') {
        break;
      }
    }
  }

  const totalCount = submission.problem.testCases.length;
  const score = totalMarks > 0 ? Math.round((earnedMarks / totalMarks) * 10000) / 100 : 0;

  const updated = await prisma.submission.update({
    where: { id: submission.id },
    data: {
      verdict: finalVerdict,
      runtimeMs: maxRuntimeMs,
      memoryKb: maxMemoryKb,
      passedCount,
      totalCount,
      score,
    },
  });

  if (updated.verdict === 'ACCEPTED') {
    await recordAcceptedSolveStats(
      submission.userId,
      submission.problemId,
      submission.problem.difficulty,
      submission.id
    ).catch((err) => {
      console.warn('[Practice Stats] Non-fatal update error:', (err as Error).message);
    });
  }

  if (submission.attemptId) {
    await recalculateAttemptScore(submission.attemptId).catch((err) => {
      console.warn('[Attempt Score] Non-fatal update error:', (err as Error).message);
    });
    await broadcastContestLeaderboardForAttempt(submission.attemptId).catch((err) => {
      console.warn('[Contest Broadcast] Non-fatal update error:', (err as Error).message);
    });
  }

  emitUpdate({
    verdict: updated.verdict,
    runtimeMs: updated.runtimeMs,
    memoryKb: updated.memoryKb,
    passedCount: updated.passedCount,
    totalCount: updated.totalCount,
    score: updated.score,
  });

  return updated;
}

export async function listProblemSubmissions(problemId: string, userId: string) {
  return prisma.submission.findMany({
    where: { problemId, userId },
    orderBy: { createdAt: 'desc' },
    take: 25,
    select: {
      id: true,
      language: true,
      verdict: true,
      runtimeMs: true,
      memoryKb: true,
      passedCount: true,
      totalCount: true,
      score: true,
      createdAt: true,
      sourceCode: true,
    },
  });
}

export async function getSubmissionById(id: string, userId: string) {
  const submission = await prisma.submission.findUnique({
    where: { id },
    include: { problem: { select: { id: true, title: true, slug: true } } },
  });
  if (!submission) {
    throw new AppError(404, 'Submission not found.');
  }
  if (submission.userId !== userId) {
    throw new AppError(403, 'Access denied.');
  }
  return submission;
}
