import { z } from 'zod';

export const createContestSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(150),
  startTime: z.coerce.date(),
  endTime: z.coerce.date(),
  durationMins: z.number().int().min(10).max(480),
  isIntercollege: z.boolean().default(false),
  teamMode: z.boolean().default(false),
  maxTeamSize: z.number().int().min(1).max(5).default(1),
  problems: z
    .array(
      z.object({
        problemId: z.string().uuid(),
        maxMarks: z.number().int().min(10).max(1000).default(100),
      })
    )
    .min(1, 'Select at least one contest problem'),
});

export const joinContestSchema = z.object({
  teamName: z.string().trim().min(2).max(80).optional(),
  teamMembers: z.array(z.string().trim().min(1).max(80)).max(5).optional(),
});

export type CreateContestInput = z.infer<typeof createContestSchema>;
export type JoinContestInput = z.infer<typeof joinContestSchema>;
