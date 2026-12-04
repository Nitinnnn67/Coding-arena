import { Router } from 'express';
import { requireAuth, requireRole } from '../../middleware/auth';
import {
  listSimilarityReportsHandler,
  triggerScanHandler,
  updateSimilarityStatusHandler,
} from './similarity.controller';

export const similarityRouter = Router();

similarityRouter.post(
  '/assessments/:id/similarity-scan',
  requireAuth,
  requireRole('FACULTY', 'RECRUITER', 'ADMIN'),
  triggerScanHandler
);

similarityRouter.get(
  '/assessments/:id/similarity-reports',
  requireAuth,
  requireRole('FACULTY', 'RECRUITER', 'ADMIN'),
  listSimilarityReportsHandler
);

similarityRouter.patch(
  '/similarity/reports/:reportId',
  requireAuth,
  requireRole('FACULTY', 'RECRUITER', 'ADMIN'),
  updateSimilarityStatusHandler
);
