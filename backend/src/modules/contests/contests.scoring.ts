import { prisma } from '../../config/prisma';
import { getIO } from '../../config/socket';
import { AppError } from '../../middleware/errorHandler';
import { AuthTokenPayload } from '../../utils/jwt';

export async function getContestLeaderboard(contestId: string, user?: AuthTokenPayload) {
  const contest = await prisma.assessment.findUnique({
    where: { id: contestId },
    include: {
      organization: { select: { id: true, name: true } },
      problems: {
        orderBy: { orderIndex: 'asc' },
        include: { problem: { select: { id: true, title: true, slug: true } } },
      },
      attempts: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              organization: { select: { name: true } },
            },
          },
          submissions: {
            orderBy: { createdAt: 'asc' },
            select: {
              problemId: true,
              verdict: true,
              score: true,
              createdAt: true,
            },
          },
        },
      },
    },
  });

  if (!contest || contest.type !== 'CONTEST') {
    throw new AppError(404, 'Contest not found.');
  }

  const canView =
    contest.isIntercollege ||
    contest.orgId === null ||
    user?.role === 'ADMIN' ||
    (user && contest.createdBy === user.userId) ||
    Boolean(user?.orgId && contest.orgId === user.orgId);
  if (!canView) {
    throw new AppError(403, 'This contest scoreboard is restricted to its host college.');
  }

  const rows = contest.attempts.map((attempt) => {
    let penaltyMinutes = 0;
    const problemBreakdown = contest.problems.map((ap) => {
      const subs = attempt.submissions.filter((s) => s.problemId === ap.problemId);
      let bestScore = 0;
      let solved = false;
      let wrongBeforeSolve = 0;

      for (const s of subs) {
        bestScore = Math.max(bestScore, (s.score / 100) * ap.maxMarks);
        if (s.verdict === 'ACCEPTED') {
          if (!solved) {
            solved = true;
            const mins = Math.max(
              0,
              Math.floor((s.createdAt.getTime() - contest.startTime.getTime()) / 60000)
            );
            penaltyMinutes += mins + wrongBeforeSolve * 20;
          }
        } else if (!solved && s.verdict !== 'PENDING' && s.verdict !== 'RUNNING') {
          wrongBeforeSolve += 1;
        }
      }

      return {
        problemId: ap.problemId,
        solved,
        score: Math.round(bestScore * 100) / 100,
        attempts: subs.length,
      };
    });

    return {
      attemptId: attempt.id,
      userId: attempt.userId,
      participantName: attempt.user.name,
      teamName: attempt.teamName,
      teamMembers: (attempt.teamMembersJson as string[] | null) ?? [],
      organization: attempt.user.organization?.name ?? 'Independent',
      totalScore: attempt.totalScore,
      penaltyMinutes,
      solvedCount: problemBreakdown.filter((p) => p.solved).length,
      problemBreakdown,
      submittedAt: attempt.submittedAt,
    };
  });

  rows.sort((a, b) => {
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
    if (a.penaltyMinutes !== b.penaltyMinutes) return a.penaltyMinutes - b.penaltyMinutes;
    return (a.submittedAt?.getTime() ?? Infinity) - (b.submittedAt?.getTime() ?? Infinity);
  });

  const ranked = rows.map((r, idx) => ({ rank: idx + 1, ...r }));

  return {
    contest: {
      id: contest.id,
      title: contest.title,
      startTime: contest.startTime,
      endTime: contest.endTime,
      durationMins: contest.durationMins,
      isIntercollege: contest.isIntercollege,
      teamMode: contest.teamMode,
      maxTeamSize: contest.maxTeamSize,
      organization: contest.organization?.name ?? 'CodeArena',
      problems: contest.problems.map((ap) => ({
        id: ap.problemId,
        title: ap.problem.title,
        maxMarks: ap.maxMarks,
      })),
    },
    leaderboard: ranked,
  };
}

export async function broadcastContestLeaderboardForAttempt(attemptId: string): Promise<void> {
  const attempt = await prisma.assessmentAttempt.findUnique({
    where: { id: attemptId },
    select: {
      assessmentId: true,
      assessment: { select: { type: true } },
    },
  });

  if (!attempt || attempt.assessment.type !== 'CONTEST') return;

  const payload = await getContestLeaderboard(attempt.assessmentId);
  const myEntry = payload.leaderboard.find((r) => r.attemptId === attemptId);
  if (myEntry) {
    await prisma.assessmentAttempt.update({
      where: { id: attemptId },
      data: { penaltyMinutes: myEntry.penaltyMinutes },
    });
  }

  getIO()?.to(`contest:${attempt.assessmentId}`).emit('contest:leaderboard', payload);
}
