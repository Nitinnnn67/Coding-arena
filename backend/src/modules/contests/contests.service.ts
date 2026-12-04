import crypto from 'crypto';
import { prisma } from '../../config/prisma';
import { getIO } from '../../config/socket';
import { AppError } from '../../middleware/errorHandler';
import { AuthTokenPayload } from '../../utils/jwt';
import { getContestLeaderboard } from './contests.scoring';
import { CreateContestInput, JoinContestInput } from './contests.schema';

function contestStatus(start: Date, end: Date): 'UPCOMING' | 'LIVE' | 'ENDED' {
  const now = new Date();
  if (now < start) return 'UPCOMING';
  if (now > end) return 'ENDED';
  return 'LIVE';
}

export async function listContests(user?: AuthTokenPayload) {
  const where = !user
    ? { type: 'CONTEST' as const, isIntercollege: true }
    : user.role === 'ADMIN'
      ? { type: 'CONTEST' as const }
      : {
          type: 'CONTEST' as const,
          OR: [
            { isIntercollege: true },
            ...(user.orgId ? [{ orgId: user.orgId }] : [{ orgId: null }]),
            { createdBy: user.userId },
          ],
        };

  const contests = await prisma.assessment.findMany({
    where,
    orderBy: { startTime: 'desc' },
    include: {
      organization: { select: { id: true, name: true } },
      creator: { select: { id: true, name: true } },
      _count: { select: { problems: true, attempts: true } },
      ...(user
        ? {
            attempts: {
              where: { userId: user.userId },
              select: {
                id: true,
                status: true,
                totalScore: true,
                teamName: true,
              },
            },
          }
        : {}),
    },
  });

  return contests.map((c) => {
    const attempts = 'attempts' in c && Array.isArray(c.attempts) ? c.attempts : [];
    return {
      id: c.id,
      title: c.title,
      startTime: c.startTime,
      endTime: c.endTime,
      durationMins: c.durationMins,
      isIntercollege: c.isIntercollege,
      teamMode: c.teamMode,
      maxTeamSize: c.maxTeamSize,
      organization: c.organization?.name ?? 'Open Arena',
      creator: c.creator,
      status: contestStatus(c.startTime, c.endTime),
      problemCount: c._count.problems,
      participantCount: c._count.attempts,
      myAttempt: attempts[0] ?? null,
    };
  });
}

export async function createContest(input: CreateContestInput, user: AuthTokenPayload) {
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
      type: 'CONTEST',
      startTime: input.startTime,
      endTime: input.endTime,
      durationMins: input.durationMins,
      isIntercollege: input.isIntercollege,
      teamMode: input.teamMode,
      maxTeamSize: input.teamMode ? Math.max(2, input.maxTeamSize) : 1,
      randomizeOrder: false,
      tabSwitchPolicy: 'WARN_AND_LOG',
      maxStrikes: 5,
      blockExternalPaste: false,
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
  });
}

export async function joinContest(
  contestId: string,
  user: AuthTokenPayload,
  input: JoinContestInput
) {
  const userId = user.userId;
  const contest = await prisma.assessment.findUnique({ where: { id: contestId } });
  if (!contest || contest.type !== 'CONTEST') {
    throw new AppError(404, 'Contest not found.');
  }

  const sameOrg = Boolean(user.orgId && contest.orgId === user.orgId);
  const canJoin =
    contest.isIntercollege ||
    contest.orgId === null ||
    user.role === 'ADMIN' ||
    contest.createdBy === userId ||
    sameOrg;
  if (!canJoin) {
    throw new AppError(403, 'This contest is restricted to its host college.');
  }

  const status = contestStatus(contest.startTime, contest.endTime);
  if (status === 'UPCOMING') {
    throw new AppError(403, 'Contest has not started yet.');
  }
  if (status === 'ENDED') {
    throw new AppError(403, 'Contest has already ended.');
  }

  if (contest.teamMode && !input.teamName) {
    throw new AppError(400, 'Team name is required for team-mode contests.');
  }
  if (contest.teamMode && (input.teamMembers?.length ?? 0) > contest.maxTeamSize) {
    throw new AppError(400, `Team size cannot exceed ${contest.maxTeamSize} members.`);
  }

  const attempt = await prisma.assessmentAttempt.upsert({
    where: { assessmentId_userId: { assessmentId: contestId, userId } },
    update: {
      ...(input.teamName ? { teamName: input.teamName } : {}),
      ...(input.teamMembers ? { teamMembersJson: input.teamMembers } : {}),
    },
    create: {
      assessmentId: contestId,
      userId,
      teamName: input.teamName ?? null,
      teamMembersJson: input.teamMembers ?? [],
    },
  });

  const payload = await getContestLeaderboard(contestId);
  getIO()?.to(`contest:${contestId}`).emit('contest:leaderboard', payload);

  return { attempt };
}

export async function getContestCertificate(contestId: string, userId: string) {
  const { contest, leaderboard } = await getContestLeaderboard(contestId);
  const entry = leaderboard.find((r) => r.userId === userId);
  if (!entry) {
    throw new AppError(404, 'You have not participated in this contest.');
  }

  const code = crypto
    .createHash('sha256')
    .update(`${contestId}:${userId}:${entry.rank}`)
    .digest('hex')
    .slice(0, 12)
    .toUpperCase();

  return {
    certificateCode: `CA-${code}`,
    contestTitle: contest.title,
    organizer: contest.organization,
    participantName: entry.participantName,
    teamName: entry.teamName,
    teamMembers: entry.teamMembers,
    organization: entry.organization,
    rank: entry.rank,
    totalParticipants: leaderboard.length,
    totalScore: entry.totalScore,
    solvedCount: entry.solvedCount,
    issuedAt: new Date().toISOString(),
  };
}
