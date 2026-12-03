import { z } from 'zod';

export const testCaseInputSchema = z.object({
  input: z.string(),
  expectedOutput: z.string(),
  isHidden: z.boolean().default(false),
  marksWeight: z.number().int().min(1).max(1000).default(10),
});

export const createProblemSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(150),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens')
    .optional(),
  descriptionMd: z.string().trim().min(10, 'Problem description is required'),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']),
  topics: z.array(z.string().trim().min(1)).min(1, 'At least one topic is required'),
  starterCodeJson: z.record(z.string(), z.string()).default({}),
  sqlSeedScript: z.string().optional(),
  timeLimitMs: z.number().int().min(500).max(15000).default(2000),
  memoryLimitKb: z.number().int().min(32768).max(1048576).default(262144),
  isPublic: z.boolean().default(true),
  testCases: z.array(testCaseInputSchema).min(1, 'At least one test case is required'),
});

export const updateProblemSchema = createProblemSchema.partial().omit({ testCases: true });

export const addTestCasesSchema = z.object({
  testCases: z.array(testCaseInputSchema).min(1),
});

export type CreateProblemInput = z.infer<typeof createProblemSchema>;
export type UpdateProblemInput = z.infer<typeof updateProblemSchema>;
