import { ProgrammingLanguage, SimilarityStatus } from '@prisma/client';
import { env } from '../../config/env';
import { prisma } from '../../config/prisma';
import { AppError } from '../../middleware/errorHandler';
import { AuthTokenPayload } from '../../utils/jwt';
import { TriggerScanInput } from './similarity.schema';

interface FastApiPairResult {
  submission_a_id: string;
  submission_b_id: string;
  token_score: number;
  ast_score: number;
  combined_score: number;
  parser_used: string;
}

interface FastApiScanResponse {
  parser_used: string;
  pairs_checked: number;
  flagged_pairs: FastApiPairResult[];
}

async function assertAssessmentAccess(assessmentId: string, user: AuthTokenPayload) {
  const assessment = await prisma.assessment.findUnique({
    where: { id: assessmentId },
    include: {
      problems: {
        include: {
          problem: { select: { id: true, title: true, starterCodeJson: true } },
        },
      },
    },
  });

  if (!assessment) {
    throw new AppError(404, 'Assessment not found.');
  }
  if (user.role !== 'ADMIN' && assessment.createdBy !== user.userId) {
    throw new AppError(403, 'Only the assessment creator or an admin can run similarity checks.');
  }
  return assessment;
}

export async function runSimilarityScan(
  assessmentId: string,
  user: AuthTokenPayload,
  input: TriggerScanInput
) {
  const assessment = await assertAssessmentAccess(assessmentId, user);

  const submissions = await prisma.submission.findMany({
    where: {
      attempt: { assessmentId },
      language: { not: 'SQL' },
      ...(input.problemId ? { problemId: input.problemId } : {}),
    },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      userId: true,
      problemId: true,
      language: true,
      sourceCode: true,
      score: true,
      createdAt: true,
    },
  });

  // Keep one representative (latest) submission per (userId, problemId, language)
  const dedupedMap = new Map<string, (typeof submissions)[number]>();
  for (const sub of submissions) {
    const key = `${sub.problemId}:${sub.language}:${sub.userId}`;
    if (!dedupedMap.has(key)) {
      dedupedMap.set(key, sub);
    }
  }

  // Group by (problemId, language)
  const groups = new Map<
    string,
    { problemId: string; language: ProgrammingLanguage; items: (typeof submissions) }
  >();
  for (const sub of dedupedMap.values()) {
    const gKey = `${sub.problemId}:${sub.language}`;
    const group = groups.get(gKey) ?? {
      problemId: sub.problemId,
      language: sub.language,
      items: [],
    };
    group.items.push(sub);
    groups.set(gKey, group);
  }

  const starterMap = new Map<string, Record<string, string>>();
  for (const ap of assessment.problems) {
    starterMap.set(
      ap.problemId,
      (ap.problem.starterCodeJson as Record<string, string> | null) ?? {}
    );
  }

  let totalPairsChecked = 0;
  let parserUsed = 'tree-sitter';
  const rowsToInsert: Array<{
    assessmentId: string;
    problemId: string;
    submissionAId: string;
    submissionBId: string;
    tokenScore: number;
    astScore: number;
    combinedScore: number;
    status: SimilarityStatus;
  }> = [];

  for (const group of groups.values()) {
    if (group.items.length < 2) continue;

    const starterCode = starterMap.get(group.problemId)?.[group.language] ?? '';
    let res: Response;
    try {
      res = await fetch(`${env.intelligenceServiceUrl}/similarity/scan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: group.language,
          starter_code: starterCode,
          threshold: input.threshold,
          submissions: group.items.map((item) => ({
            submission_id: item.id,
            user_id: item.userId,
            code: item.sourceCode,
          })),
        }),
      });
    } catch {
      throw new AppError(
        503,
        'Intelligence service is offline. Start intelligence-service on port 8000.'
      );
    }

    if (!res.ok) {
      throw new AppError(502, `Similarity engine failed (${res.status}).`);
    }

    const data = (await res.json()) as FastApiScanResponse;
    parserUsed = data.parser_used;
    totalPairsChecked += data.pairs_checked;

    for (const pair of data.flagged_pairs) {
      rowsToInsert.push({
        assessmentId,
        problemId: group.problemId,
        submissionAId: pair.submission_a_id,
        submissionBId: pair.submission_b_id,
        tokenScore: pair.token_score,
        astScore: pair.ast_score,
        combinedScore: pair.combined_score,
        status: 'FLAGGED',
      });
    }
  }

  await prisma.$transaction(async (tx) => {
    await tx.similarityReport.deleteMany({
      where: {
        assessmentId,
        ...(input.problemId ? { problemId: input.problemId } : {}),
      },
    });
    if (rowsToInsert.length > 0) {
      await tx.similarityReport.createMany({ data: rowsToInsert });
    }
  });

  const reports = await listSimilarityReports(assessmentId, user);
  return {
    parserUsed,
    totalPairsChecked,
    flaggedCount: rowsToInsert.length,
    ...reports,
  };
}

export async function listSimilarityReports(assessmentId: string, user: AuthTokenPayload) {
  const assessment = await assertAssessmentAccess(assessmentId, user);

  const reports = await prisma.similarityReport.findMany({
    where: { assessmentId },
    orderBy: { combinedScore: 'desc' },
    include: {
      problem: { select: { id: true, title: true, slug: true } },
      submissionA: {
        select: {
          id: true,
          language: true,
          sourceCode: true,
          verdict: true,
          createdAt: true,
          user: { select: { id: true, name: true, email: true } },
        },
      },
      submissionB: {
        select: {
          id: true,
          language: true,
          sourceCode: true,
          verdict: true,
          createdAt: true,
          user: { select: { id: true, name: true, email: true } },
        },
      },
    },
  });

  return {
    assessment: { id: assessment.id, title: assessment.title },
    reports,
  };
}

export async function updateSimilarityReportStatus(
  reportId: string,
  status: SimilarityStatus,
  user: AuthTokenPayload
) {
  const existing = await prisma.similarityReport.findUnique({
    where: { id: reportId },
    include: { assessment: { select: { createdBy: true } } },
  });

  if (!existing) {
    throw new AppError(404, 'Similarity report not found.');
  }
  if (user.role !== 'ADMIN' && existing.assessment.createdBy !== user.userId) {
    throw new AppError(403, 'Access denied.');
  }

  return prisma.similarityReport.update({
    where: { id: reportId },
    data: { status },
  });
}
