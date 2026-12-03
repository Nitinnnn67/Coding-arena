import bcrypt from 'bcryptjs';
import { OrgType, User } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AppError } from '../../middleware/errorHandler';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../../utils/jwt';
import { LoginInput, RegisterInput } from './auth.schema';

function sanitizeUser(
  user: User & { organization?: { id: string; name: string; type: OrgType } | null }
) {
  return {
    id: user.id,
    orgId: user.orgId,
    name: user.name,
    email: user.email,
    role: user.role,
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

export async function registerUser(input: RegisterInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new AppError(409, 'An account with this email already exists.');
  }

  let resolvedOrgId: string | null = input.orgId ?? null;

  if (resolvedOrgId) {
    const orgExists = await prisma.organization.findUnique({ where: { id: resolvedOrgId } });
    if (!orgExists) {
      throw new AppError(404, 'Selected organization does not exist.');
    }
  } else if (input.organizationName) {
    const defaultType: OrgType = input.role === 'RECRUITER' ? 'COMPANY' : 'COLLEGE';
    const existingOrg = await prisma.organization.findFirst({
      where: { name: { equals: input.organizationName, mode: 'insensitive' } },
    });
    if (existingOrg) {
      resolvedOrgId = existingOrg.id;
    } else {
      const createdOrg = await prisma.organization.create({
        data: {
          name: input.organizationName,
          type: input.organizationType ?? defaultType,
        },
      });
      resolvedOrgId = createdOrg.id;
    }
  }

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
