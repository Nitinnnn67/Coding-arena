import { NextFunction, Request, Response } from 'express';
import { prisma } from '../../config/prisma';
import { AppError } from '../../middleware/errorHandler';
import {
  createAssessmentSchema,
  saveDraftSchema,
  securityEventSchema,
  submitAttemptSchema,
} from './assessments.schema';
import {
  createAssessment,
  exportAssessmentCsv,
  finalizeAttempt,
  getAssessmentDetails,
  getAssessmentReport,
  listAssessments,
  recordSecurityEvent,
  saveAttemptDraft,
  startOrResumeAttempt,
} from './assessments.service';

export async function listAssessmentsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const assessments = await listAssessments(req.user!);
    res.json({ assessments });
  } catch (err) {
    next(err);
  }
}

export async function createAssessmentHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = createAssessmentSchema.parse(req.body);
    const assessment = await createAssessment(parsed, req.user!);
    res.status(201).json({ assessment });
  } catch (err) {
    next(err);
  }
}

export async function getAssessmentHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const assessment = await getAssessmentDetails(String(req.params.id), req.user!);
    res.json({ assessment });
  } catch (err) {
    next(err);
  }
}

export async function startAttemptHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await startOrResumeAttempt(String(req.params.id), req.user!);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function saveDraftHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = saveDraftSchema.parse(req.body);
    const result = await saveAttemptDraft(String(req.params.attemptId), req.user!.userId, parsed);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function securityEventHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = securityEventSchema.parse(req.body);
    const result = await recordSecurityEvent(
      String(req.params.attemptId),
      req.user!.userId,
      parsed
    );
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function submitAttemptHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const attemptId = String(req.params.attemptId);
    const attempt = await prisma.assessmentAttempt.findUnique({ where: { id: attemptId } });
    if (!attempt || attempt.userId !== req.user!.userId) {
      throw new AppError(404, 'Attempt not found.');
    }
    const parsed = submitAttemptSchema.parse(req.body ?? {});
    const isForce = req.path.endsWith('/force-submit');
    const updated = await finalizeAttempt(
      attemptId,
      isForce ? 'AUTO_SUBMITTED_VIOLATION' : 'SUBMITTED',
      parsed.reason ?? (isForce ? 'FORCE_SUBMITTED' : 'MANUAL_SUBMIT'),
      parsed.drafts
    );
    res.json({ attempt: updated });
  } catch (err) {
    next(err);
  }
}

export async function reportHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const report = await getAssessmentReport(String(req.params.id), req.user!);
    res.json({ report });
  } catch (err) {
    next(err);
  }
}

export async function exportCsvHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { filename, csv } = await exportAssessmentCsv(String(req.params.id), req.user!);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csv);
  } catch (err) {
    next(err);
  }
}
