import { z } from 'zod';

const languageEnum = z.enum(['PYTHON', 'JAVA', 'C', 'CPP', 'SQL']);

export const runCodeSchema = z.object({
  problemId: z.string().uuid().optional(),
  attemptId: z.string().uuid().optional(),
  language: languageEnum,
  sourceCode: z.string().min(1, 'Source code cannot be empty').max(65536),
  customInput: z.string().optional(),
});

export const submitCodeSchema = z.object({
  problemId: z.string().uuid(),
  language: languageEnum,
  sourceCode: z.string().min(1, 'Source code cannot be empty').max(65536),
  attemptId: z.string().uuid().optional(),
});

export type RunCodeInput = z.infer<typeof runCodeSchema>;
export type SubmitCodeInput = z.infer<typeof submitCodeSchema>;
