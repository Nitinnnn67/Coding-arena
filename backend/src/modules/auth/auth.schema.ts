import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: z.string().min(6, 'Password must be at least 6 characters').max(128),
  role: z.enum(['STUDENT', 'FACULTY', 'RECRUITER']).default('STUDENT'),
  orgId: z.string().uuid().optional(),
  organizationName: z.string().trim().min(2).max(120).optional(),
  organizationType: z.enum(['COLLEGE', 'COMPANY']).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100).optional(),
    bio: z.string().trim().max(300, 'Bio cannot exceed 300 characters').optional(),
    branch: z.string().trim().max(80).optional(),
    semester: z.string().trim().max(40).optional(),
    githubUrl: z
      .string()
      .trim()
      .refine((v) => v === '' || /^https?:\/\/.+/.test(v), 'Enter a valid http(s) URL')
      .optional(),
    orgId: z.string().uuid().nullable().optional(),
    organizationName: z.string().trim().min(2).max(120).optional(),
    currentPassword: z.string().optional(),
    newPassword: z.string().min(6, 'New password must be at least 6 characters').max(128).optional(),
  })
  .refine((data) => !data.newPassword || Boolean(data.currentPassword), {
    message: 'Current password is required to set a new password',
    path: ['currentPassword'],
  });

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
