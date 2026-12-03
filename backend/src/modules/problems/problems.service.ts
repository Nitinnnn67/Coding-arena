import { Difficulty, Prisma } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AppError } from '../../middleware/errorHandler';
import { AuthTokenPayload } from '../../utils/jwt';
import { CreateProblemInput, UpdateProblemInput } from './problems.schema';

function toSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export async function listProblems(params: {
  difficulty?: Difficulty;
  topic?: string;
  search?: string;
  user?: AuthTokenPayload;
}) {
  const where: Prisma.ProblemWhereInput = {};

  if (!params.user || params.user.role === 'STUDENT') {
    where.isPublic = true;
  } else if (params.user.role !== 'ADMIN') {
    where.OR = [{ isPublic: true }, { createdBy: params.user.userId }];
  }

  if (params.difficulty) {
    where.difficulty = params.difficulty;
  }
  if (params.topic) {
    where.topics = { has: params.topic };
  }
  if (params.search) {
    where.title = { contains: params.search, mode: 'insensitive' };
  }

  const problems = await prisma.problem.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      title: true,
      slug: true,
      difficulty: true,
      topics: true,
      timeLimitMs: true,
      memoryLimitKb: true,
      isPublic: true,
      sqlSeedScript: true,
      createdAt: true,
      creator: { select: { id: true, name: true } },
      _count: { select: { testCases: true, submissions: true } },
    },
  });

  let solvedSet = new Set<string>();
  if (params.user) {
    const solved = await prisma.submission.findMany({
      where: {
        userId: params.user.userId,
        verdict: 'ACCEPTED',
        problemId: { in: problems.map((p) => p.id) },
      },
      select: { problemId: true },
      distinct: ['problemId'],
    });
    solvedSet = new Set(solved.map((s) => s.problemId));
  }

  return problems.map(({ sqlSeedScript, ...p }) => ({
    ...p,
    isSqlProblem: Boolean(sqlSeedScript),
    solved: solvedSet.has(p.id),
  }));
}

export async function getProblemBySlug(
  slug: string,
  user?: AuthTokenPayload,
  includeHidden = false
) {
  const problem = await prisma.problem.findUnique({
    where: { slug },
    include: {
      creator: { select: { id: true, name: true } },
      testCases: {
        orderBy: { isHidden: 'asc' },
      },
    },
  });

  if (!problem) {
    throw new AppError(404, 'Problem not found.');
  }

  const canSeeHidden =
    includeHidden &&
    user &&
    (user.role === 'ADMIN' ||
      user.role === 'FACULTY' ||
      user.role === 'RECRUITER' ||
      problem.createdBy === user.userId);

  if (!problem.isPublic && !canSeeHidden) {
    throw new AppError(403, 'This problem is private.');
  }

  return {
    ...problem,
    isSqlProblem: Boolean(problem.sqlSeedScript),
    testCases: canSeeHidden
      ? problem.testCases
      : problem.testCases.filter((tc) => !tc.isHidden),
    hiddenTestCount: problem.testCases.filter((tc) => tc.isHidden).length,
  };
}

export async function createProblem(input: CreateProblemInput, user: AuthTokenPayload) {
  const baseSlug = input.slug || toSlug(input.title) || 'problem';
  const existingSlug = await prisma.problem.findUnique({ where: { slug: baseSlug } });
  const slug = existingSlug ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

  return prisma.problem.create({
    data: {
      title: input.title,
      slug,
      descriptionMd: input.descriptionMd,
      difficulty: input.difficulty,
      topics: input.topics,
      starterCodeJson: input.starterCodeJson,
      sqlSeedScript: input.sqlSeedScript ?? null,
      timeLimitMs: input.timeLimitMs,
      memoryLimitKb: input.memoryLimitKb,
      isPublic: input.isPublic,
      orgId: user.orgId,
      createdBy: user.userId,
      testCases: {
        create: input.testCases,
      },
    },
    include: {
      testCases: true,
    },
  });
}

export async function updateProblem(
  id: string,
  input: UpdateProblemInput,
  user: AuthTokenPayload
) {
  const existing = await prisma.problem.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, 'Problem not found.');
  }
  if (user.role !== 'ADMIN' && existing.createdBy !== user.userId) {
    throw new AppError(403, 'Only the problem creator or an admin can edit this problem.');
  }

  return prisma.problem.update({
    where: { id },
    data: input,
    include: { testCases: true },
  });
}

export async function deleteProblem(id: string, user: AuthTokenPayload) {
  const existing = await prisma.problem.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, 'Problem not found.');
  }
  if (user.role !== 'ADMIN' && existing.createdBy !== user.userId) {
    throw new AppError(403, 'Only the problem creator or an admin can delete this problem.');
  }

  await prisma.problem.delete({ where: { id } });
}

export async function addProblemTestCases(
  problemId: string,
  testCases: Array<{ input: string; expectedOutput: string; isHidden: boolean; marksWeight: number }>,
  user: AuthTokenPayload
) {
  const existing = await prisma.problem.findUnique({ where: { id: problemId } });
  if (!existing) {
    throw new AppError(404, 'Problem not found.');
  }
  if (user.role !== 'ADMIN' && existing.createdBy !== user.userId) {
    throw new AppError(403, 'Only the problem creator or an admin can add test cases.');
  }

  await prisma.testCase.createMany({
    data: testCases.map((tc) => ({ ...tc, problemId })),
  });

  return prisma.testCase.findMany({ where: { problemId } });
}
