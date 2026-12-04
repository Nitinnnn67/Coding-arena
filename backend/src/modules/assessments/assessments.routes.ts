import { Router } from 'express';
import { requireAuth, requireRole } from '../../middleware/auth';
import {
  createAssessmentHandler,
  exportCsvHandler,
  getAssessmentHandler,
  listAssessmentsHandler,
  reportHandler,
  saveDraftHandler,
  securityEventHandler,
  startAttemptHandler,
  submitAttemptHandler,
} from './assessments.controller';

export const assessmentsRouter = Router();

assessmentsRouter.get('/', requireAuth, listAssessmentsHandler);
assessmentsRouter.post(
  '/',
  requireAuth,
  requireRole('FACULTY', 'RECRUITER', 'ADMIN'),
  createAssessmentHandler
);
assessmentsRouter.get('/:id', requireAuth, getAssessmentHandler);
assessmentsRouter.post('/:id/start', requireAuth, startAttemptHandler);
assessmentsRouter.put('/attempts/:attemptId/draft', requireAuth, saveDraftHandler);
assessmentsRouter.post('/attempts/:attemptId/security-event', requireAuth, securityEventHandler);
assessmentsRouter.post('/attempts/:attemptId/submit', requireAuth, submitAttemptHandler);
assessmentsRouter.post('/attempts/:attemptId/force-submit', requireAuth, submitAttemptHandler);
assessmentsRouter.get(
  '/:id/report',
  requireAuth,
  requireRole('FACULTY', 'RECRUITER', 'ADMIN'),
  reportHandler
);
assessmentsRouter.get(
  '/:id/export',
  requireAuth,
  requireRole('FACULTY', 'RECRUITER', 'ADMIN'),
  exportCsvHandler
);
