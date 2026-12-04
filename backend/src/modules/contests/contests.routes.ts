import { Router } from 'express';
import { optionalAuth, requireAuth, requireRole } from '../../middleware/auth';
import {
  certificateHandler,
  createContestHandler,
  joinContestHandler,
  leaderboardHandler,
  listContestsHandler,
} from './contests.controller';

export const contestsRouter = Router();

contestsRouter.get('/', optionalAuth, listContestsHandler);
contestsRouter.post(
  '/',
  requireAuth,
  requireRole('FACULTY', 'RECRUITER', 'ADMIN'),
  createContestHandler
);
contestsRouter.get('/:id/leaderboard', optionalAuth, leaderboardHandler);
contestsRouter.post('/:id/join', requireAuth, joinContestHandler);
contestsRouter.get('/:id/certificate', requireAuth, certificateHandler);
