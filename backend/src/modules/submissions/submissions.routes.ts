import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import {
  getSubmissionHandler,
  listProblemSubmissionsHandler,
  runCodeHandler,
  submitCodeHandler,
} from './submissions.controller';

export const submissionsRouter = Router();

submissionsRouter.post('/run', requireAuth, runCodeHandler);
submissionsRouter.post('/submit', requireAuth, submitCodeHandler);
submissionsRouter.get('/problem/:problemId', requireAuth, listProblemSubmissionsHandler);
submissionsRouter.get('/:id', requireAuth, getSubmissionHandler);
