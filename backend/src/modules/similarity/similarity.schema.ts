import { z } from 'zod';

export const triggerScanSchema = z.object({
  threshold: z.number().min(0).max(100).default(60),
  problemId: z.string().uuid().optional(),
});

export const updateSimilarityStatusSchema = z.object({
  status: z.enum(['FLAGGED', 'CONFIRMED', 'DISMISSED']),
});

export type TriggerScanInput = z.infer<typeof triggerScanSchema>;
export type UpdateSimilarityStatusInput = z.infer<typeof updateSimilarityStatusSchema>;
