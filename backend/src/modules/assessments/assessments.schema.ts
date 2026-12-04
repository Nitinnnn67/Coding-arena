import { z } from 'zod';

export const createAssessmentSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(150),
  type: z.enum(['EXAM', 'CONTEST', 'RECRUITMENT']).default('EXAM'),
  startTime: z.coerce.date(),
  endTime: z.coerce.date(),
  durationMins: z.number().int().min(5).max(360),
  randomizeOrder: z.boolean().default(false),
  tabSwitchPolicy: z
    .enum(['WARN_AND_LOG', 'STRIKE_LIMIT', 'AUTO_SUBMIT_IMMEDIATE'])
    .default('WARN_AND_LOG'),
  maxStrikes: z.number().int().min(0).max(20).default(3),
  blockExternalPaste: z.boolean().default(true),
  problems: z
    .array(
      z.object({
        problemId: z.string().uuid(),
        maxMarks: z.number().int().min(1).max(1000).default(100),
      })
    )
    .min(1, 'Select at least one problem'),
});

export const saveDraftSchema = z.object({
  problemId: z.string().uuid(),
  language: z.enum(['PYTHON', 'JAVA', 'C', 'CPP', 'SQL']),
  code: z.string().max(65536),
  sessionToken: z.string().optional(),
});

export const securityEventSchema = z.object({
  eventType: z.enum([
    'TAB_SWITCH',
    'WINDOW_BLUR',
    'FULLSCREEN_EXIT',
    'EXTERNAL_PASTE',
    'BURST_INPUT',
    'DEVTOOLS_ATTEMPT',
  ]),
  sessionToken: z.string().optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
  drafts: z
    .record(
      z.string(),
      z.object({
        language: z.enum(['PYTHON', 'JAVA', 'C', 'CPP', 'SQL']),
        code: z.string().max(65536),
      })
    )
    .optional(),
});

export const submitAttemptSchema = z.object({
  reason: z.string().max(100).optional(),
  drafts: z
    .record(
      z.string(),
      z.object({
        language: z.enum(['PYTHON', 'JAVA', 'C', 'CPP', 'SQL']),
        code: z.string().max(65536),
      })
    )
    .optional(),
});

export type CreateAssessmentInput = z.infer<typeof createAssessmentSchema>;
export type SaveDraftInput = z.infer<typeof saveDraftSchema>;
export type SecurityEventInput = z.infer<typeof securityEventSchema>;
export type SubmitAttemptInput = z.infer<typeof submitAttemptSchema>;
