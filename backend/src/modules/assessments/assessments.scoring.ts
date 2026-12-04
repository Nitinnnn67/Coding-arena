import { prisma } from '../../config/prisma';

export async function recalculateAttemptScore(attemptId: string): Promise<number> {
  const attempt = await prisma.assessmentAttempt.findUnique({
    where: { id: attemptId },
    include: {
      assessment: { include: { problems: true } },
      submissions: true,
    },
  });
  if (!attempt) return 0;

  let totalScore = 0;
  for (const ap of attempt.assessment.problems) {
    const subs = attempt.submissions.filter((s) => s.problemId === ap.problemId);
    const bestPct = subs.reduce((max, s) => Math.max(max, s.score), 0);
    totalScore += (bestPct / 100) * ap.maxMarks;
  }

  const rounded = Math.round(totalScore * 100) / 100;
  await prisma.assessmentAttempt.update({
    where: { id: attemptId },
    data: { totalScore: rounded },
  });
  return rounded;
}
