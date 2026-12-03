import { Router } from 'express';
import { optionalAuth, requireAuth, requireRole } from '../../middleware/auth';
import {
  addTestCasesHandler,
  createProblemHandler,
  deleteProblemHandler,
  getProblemHandler,
  listProblemsHandler,
  updateProblemHandler,
} from './problems.controller';

export const problemsRouter = Router();

problemsRouter.get('/', optionalAuth, listProblemsHandler);
problemsRouter.get('/:slug', optionalAuth, getProblemHandler);
problemsRouter.post(
  '/',
  requireAuth,
  requireRole('FACULTY', 'RECRUITER', 'ADMIN'),
  createProblemHandler
);
problemsRouter.patch(
  '/:id',
  requireAuth,
  requireRole('FACULTY', 'RECRUITER', 'ADMIN'),
  updateProblemHandler
);
problemsRouter.delete(
  '/:id',
  requireAuth,
  requireRole('FACULTY', 'RECRUITER', 'ADMIN'),
  deleteProblemHandler
);
problemsRouter.post(
  '/:id/testcases',
  requireAuth,
  requireRole('FACULTY', 'RECRUITER', 'ADMIN'),
  addTestCasesHandler
);
