import { NextFunction, Request, Response, Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/prisma';
import { requireAuth, requireRole } from '../../middleware/auth';

const createOrgSchema = z.object({
  name: z.string().trim().min(2).max(120),
  type: z.enum(['COLLEGE', 'COMPANY']),
});

export const orgRouter = Router();

orgRouter.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const organizations = await prisma.organization.findMany({
      select: { id: true, name: true, type: true, createdAt: true },
      orderBy: { name: 'asc' },
    });
    res.json({ organizations });
  } catch (err) {
    next(err);
  }
});

orgRouter.post(
  '/',
  requireAuth,
  requireRole('ADMIN', 'FACULTY', 'RECRUITER'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = createOrgSchema.parse(req.body);
      const organization = await prisma.organization.create({ data });
      res.status(201).json({ organization });
    } catch (err) {
      next(err);
    }
  }
);
