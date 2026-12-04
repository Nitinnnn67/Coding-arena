import { NextFunction, Request, Response, Router } from 'express';
import { optionalAuth, requireAuth } from '../../middleware/auth';
import {
  getDailyChallenge,
  getLeaderboard,
  getMyPracticeSummary,
} from './practice.service';

export const practiceRouter = Router();

practiceRouter.get('/daily', optionalAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const daily = await getDailyChallenge(req.user?.userId);
    res.json({ daily });
  } catch (err) {
    next(err);
  }
});

practiceRouter.get(
  '/leaderboard',
  optionalAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const scope = req.query.scope === 'college' ? 'college' : 'global';
      const leaderboard = await getLeaderboard({
        scope,
        orgId: req.user?.orgId ?? null,
      });
      res.json({ scope, leaderboard });
    } catch (err) {
      next(err);
    }
  }
);

practiceRouter.get(
  '/summary',
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const summary = await getMyPracticeSummary(req.user!.userId);
      res.json({ summary });
    } catch (err) {
      next(err);
    }
  }
);
