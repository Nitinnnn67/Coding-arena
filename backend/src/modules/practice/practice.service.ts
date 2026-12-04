import { Difficulty, Prisma } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { redisConnection } from '../../config/redis';

const DIFFICULTY_POINTS: Record<Difficulty, number> = {
  EASY: 10,
  MEDIUM: 25,
  HARD: 50,
};

function startOfUtcDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

async function syncRedisLeaderboard(userId: string, orgId: string | null, rating: number) {
  if (redisConnection.status !== 'ready') return;
  try {
    await redisConnection.zadd('leaderboard:global', rating, userId);
    if (orgId) {
      await redisConnection.zadd(`leaderboard:org:${orgId}`, rating, userId);
    }
  } catch {
    // Non-fatal if Redis is unavailable
  }
}

export async function recordAcceptedSolveStats(
  userId: string,
  problemId: string,
  difficulty: Difficulty,
  currentSubmissionId: string
): Promise<void> {
  const previousAcceptedOnProblem = await prisma.submission.count({
    where: {
      userId,
      problemId,
      verdict: 'ACCEPTED',
      id: { not: currentSubmissionId },
    },
  });

  const todayStart = startOfUtcDay(new Date());
  const yesterdayStart = new Date(todayStart.getTime() - 24 * 60 * 60 * 1000);

  const [solvedTodayBefore, solvedYesterday, user] = await Promise.all([
    prisma.submission.count({
      where: {
        userId,
        verdict: 'ACCEPTED',
        id: { not: currentSubmissionId },
        createdAt: { gte: todayStart },
      },
    }),
    prisma.submission.count({
      where: {
        userId,
        verdict: 'ACCEPTED',
        createdAt: { gte: yesterdayStart, lt: todayStart },
      },
    }),
    prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, orgId: true, streakCount: true, rating: true },
    }),
  ]);

  if (!user) return;

  let nextStreak = user.streakCount;
  if (solvedTodayBefore === 0) {
    nextStreak = solvedYesterday > 0 ? user.streakCount + 1 : 1;
  } else if (nextStreak === 0) {
    nextStreak = 1;
  }

  const ratingBonus = previousAcceptedOnProblem === 0 ? DIFFICULTY_POINTS[difficulty] : 0;
  const nextRating = user.rating + ratingBonus;

  await prisma.user.update({
    where: { id: userId },
    data: {
      streakCount: nextStreak,
      rating: nextRating,
    },
  });

  await syncRedisLeaderboard(user.id, user.orgId, nextRating);
}

export async function getDailyChallenge(userId?: string) {
  const problems = await prisma.problem.findMany({
    where: { isPublic: true },
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      title: true,
      slug: true,
      difficulty: true,
      topics: true,
      sqlSeedScript: true,
    },
  });

  if (problems.length === 0) return null;

  const todayKey = new Date().toISOString().slice(0, 10);
  let hash = 0;
  for (let i = 0; i < todayKey.length; i++) {
    hash = (hash * 31 + todayKey.charCodeAt(i)) >>> 0;
  }
  const chosen = problems[hash % problems.length];

  let solved = false;
  if (userId) {
    const count = await prisma.submission.count({
      where: { userId, problemId: chosen.id, verdict: 'ACCEPTED' },
    });
    solved = count > 0;
  }

  return {
    date: todayKey,
    id: chosen.id,
    title: chosen.title,
    slug: chosen.slug,
    difficulty: chosen.difficulty,
    topics: chosen.topics,
    isSqlProblem: Boolean(chosen.sqlSeedScript),
    solved,
  };
}

export async function getLeaderboard(params: {
  scope: 'global' | 'college';
  orgId?: string | null;
  limit?: number;
}) {
  const where: Prisma.UserWhereInput = { role: 'STUDENT' };
  if (params.scope === 'college' && params.orgId) {
    where.orgId = params.orgId;
  }

  const users = await prisma.user.findMany({
    where,
    orderBy: [{ rating: 'desc' }, { streakCount: 'desc' }, { createdAt: 'asc' }],
    take: params.limit ?? 50,
    select: {
      id: true,
      name: true,
      rating: true,
      streakCount: true,
      organization: { select: { id: true, name: true } },
    },
  });

  const solvedRows = await prisma.submission.findMany({
    where: {
      userId: { in: users.map((u) => u.id) },
      verdict: 'ACCEPTED',
    },
    select: { userId: true, problemId: true },
    distinct: ['userId', 'problemId'],
  });

  const solvedCounts = new Map<string, number>();
  for (const row of solvedRows) {
    solvedCounts.set(row.userId, (solvedCounts.get(row.userId) ?? 0) + 1);
  }

  return users.map((u, idx) => ({
    rank: idx + 1,
    id: u.id,
    name: u.name,
    rating: u.rating,
    streakCount: u.streakCount,
    solvedCount: solvedCounts.get(u.id) ?? 0,
    organization: u.organization?.name ?? 'Independent',
  }));
}

export async function getMyPracticeSummary(userId: string) {
  const [user, solvedSubmissions, recentSubmissions] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { streakCount: true, rating: true },
    }),
    prisma.submission.findMany({
      where: { userId, verdict: 'ACCEPTED' },
      distinct: ['problemId'],
      select: {
        language: true,
        problem: { select: { id: true, difficulty: true } },
      },
    }),
    prisma.submission.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: {
        id: true,
        language: true,
        verdict: true,
        runtimeMs: true,
        score: true,
        createdAt: true,
        problem: { select: { title: true, slug: true, difficulty: true } },
      },
    }),
  ]);

  const byDifficulty = { EASY: 0, MEDIUM: 0, HARD: 0 };
  const languagesUsed = new Set<string>();
  for (const item of solvedSubmissions) {
    byDifficulty[item.problem.difficulty] += 1;
    languagesUsed.add(item.language);
  }

  const totalSolved = solvedSubmissions.length;
  const achievements: string[] = [];
  if (totalSolved >= 1) achievements.push('First Solve');
  if (totalSolved >= 5) achievements.push('Problem Solver 5+');
  if ((user?.streakCount ?? 0) >= 3) achievements.push('3+ Day Streak');
  if (languagesUsed.size >= 2) achievements.push('Polyglot Coder');
  if (languagesUsed.has('SQL')) achievements.push('SQL Explorer');

  return {
    streakCount: user?.streakCount ?? 0,
    rating: user?.rating ?? 1200,
    totalSolved,
    byDifficulty,
    achievements,
    recentSubmissions,
  };
}
