import { NextFunction, Request, Response } from 'express';
import {
  loginSchema,
  refreshSchema,
  registerSchema,
  updateProfileSchema,
} from './auth.schema';
import {
  getUserProfile,
  loginUser,
  refreshAuthTokens,
  registerUser,
  updateUserProfile,
} from './auth.service';

export async function registerHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = registerSchema.parse(req.body);
    const result = await registerUser(parsed);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function loginHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = loginSchema.parse(req.body);
    const result = await loginUser(parsed);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function refreshHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { refreshToken } = refreshSchema.parse(req.body);
    const tokens = await refreshAuthTokens(refreshToken);
    res.json(tokens);
  } catch (err) {
    next(err);
  }
}

export async function meHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const profile = await getUserProfile(req.user!.userId);
    res.json({ user: profile });
  } catch (err) {
    next(err);
  }
}

export async function updateProfileHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = updateProfileSchema.parse(req.body);
    const result = await updateUserProfile(req.user!.userId, parsed);
    res.json(result);
  } catch (err) {
    next(err);
  }
}
