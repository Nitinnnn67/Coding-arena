import bcrypt from 'bcryptjs';
import { OrgType, User, UserRole } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AppError } from '../../middleware/errorHandler';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../../utils/jwt';
import { LoginInput, RegisterInput, UpdateProfileInput } from './auth.schema';

function sanitizeUser(
  user: User & { organization?: { id: string; name: string; type: OrgType } | null }
) {
  return {
    id: user.id,
    orgId: user.orgId,
    name: user.name,
    email: user.email,
    role: user.role,
    bio: user.bio,
    branch: user.branch,
    semester: user.semester,
    githubUrl: user.githubUrl,
    streakCount: user.streakCount,
    rating: user.rating,
    createdAt: user.createdAt,
    organization: user.organization ?? null,
  };
}

function issueTokens(user: Pick<User, 'id' | 'role' | 'orgId'>) {
  const payload = { userId: user.id, role: user.role, orgId: user.orgId };
  return {
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
  };
}

async function resolveOrganizationId(params: {
  orgId?: string | null;
  organizationName?: string;
  organizationType?: OrgType;
  role: UserRole;
  fallbackOrgId: string | null;
}): Promise<string | null> {
  if (params.orgId !== undefined) {
    if (params.orgId === null) return null;
    const orgExists = await prisma.organization.findUnique({ where: { id: params.orgId } });
    if (!orgExists) {
      throw new AppError(404, 'Selected organization does not exist.');
    }
    return orgExists.id;
  }

  if (params.organizationName) {
    const defaultType: OrgType = params.role === 'RECRUITER' ? 'COMPANY' : 'COLLEGE';
    const existingOrg = await prisma.organization.findFirst({
      where: { name: { equals: params.organizationName, mode: 'insensitive' } },
    });
    if (existingOrg) return existingOrg.id;

    const createdOrg = await prisma.organization.create({
      data: {
        name: params.organizationName,
        type: params.organizationType ?? defaultType,
      },
    });
    return createdOrg.id;
  }

  return params.fallbackOrgId;
}

export async function registerUser(input: RegisterInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new AppError(409, 'An account with this email already exists.');
  }

  const resolvedOrgId = await resolveOrganizationId({
    orgId: input.orgId,
    organizationName: input.organizationName,
    organizationType: input.organizationType,
    role: input.role,
    fallbackOrgId: null,
  });

  const passwordHash = await bcrypt.hash(input.password, 10);

  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      passwordHash,
      role: input.role,
      orgId: resolvedOrgId,
    },
    include: {
      organization: { select: { id: true, name: true, type: true } },
    },
  });

  return {
    user: sanitizeUser(user),
    ...issueTokens(user),
  };
}

export async function loginUser(input: LoginInput) {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
    include: {
      organization: { select: { id: true, name: true, type: true } },
    },
  });

  if (!user) {
    throw new AppError(401, 'Invalid email or password.');
  }

  const valid = await bcrypt.compare(input.password, user.passwordHash);
  if (!valid) {
    throw new AppError(401, 'Invalid email or password.');
  }

  return {
    user: sanitizeUser(user),
    ...issueTokens(user),
  };
}

export async function refreshAuthTokens(refreshToken: string) {
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw new AppError(401, 'Invalid or expired refresh token.');
  }

  const user = await prisma.user.findUnique({ where: { id: payload.userId } });
  if (!user) {
    throw new AppError(401, 'User account no longer exists.');
  }

  return issueTokens(user);
}

export async function getUserProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      organization: { select: { id: true, name: true, type: true } },
      _count: {
        select: {
          submissions: true,
          attempts: true,
          createdProblems: true,
          createdAssessments: true,
        },
      },
    },
  });

  if (!user) {
    throw new AppError(404, 'User not found.');
  }

  return {
    ...sanitizeUser(user),
    stats: user._count,
  };
}

export async function updateUserProfile(userId: string, input: UpdateProfileInput) {
  const existing = await prisma.user.findUnique({ where: { id: userId } });
  if (!existing) {
    throw new AppError(404, 'User not found.');
  }

  let nextPasswordHash = existing.passwordHash;
  if (input.newPassword) {
    const valid = await bcrypt.compare(input.currentPassword ?? '', existing.passwordHash);
    if (!valid) {
      throw new AppError(400, 'Current password is incorrect.');
    }
    nextPasswordHash = await bcrypt.hash(input.newPassword, 10);
  }

  const resolvedOrgId = await resolveOrganizationId({
    orgId: input.orgId,
    organizationName: input.organizationName,
    role: existing.role,
    fallbackOrgId: existing.orgId,
  });

  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.bio !== undefined ? { bio: input.bio || null } : {}),
      ...(input.branch !== undefined ? { branch: input.branch || null } : {}),
      ...(input.semester !== undefined ? { semester: input.semester || null } : {}),
      ...(input.githubUrl !== undefined ? { githubUrl: input.githubUrl || null } : {}),
      orgId: resolvedOrgId,
      passwordHash: nextPasswordHash,
    },
    include: {
      organization: { select: { id: true, name: true, type: true } },
      _count: {
        select: {
          submissions: true,
          attempts: true,
          createdProblems: true,
          createdAssessments: true,
        },
      },
    },
  });

  return {
    user: {
      ...sanitizeUser(updated),
      stats: updated._count,
    },
    ...issueTokens(updated),
  };
}
