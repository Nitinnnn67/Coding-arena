import { NextFunction, Request, Response } from 'express';
import { runCodeSchema, submitCodeSchema } from './submissions.schema';
import {
  createSubmission,
  getSubmissionById,
  listProblemSubmissions,
  runCode,
} from './submissions.service';

export async function runCodeHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = runCodeSchema.parse(req.body);
    const result = await runCode(parsed, req.user!);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function submitCodeHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = submitCodeSchema.parse(req.body);
    const submission = await createSubmission(parsed, req.user!);
    res.status(202).json({ submission });
  } catch (err) {
    next(err);
  }
}

export async function listProblemSubmissionsHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const submissions = await listProblemSubmissions(String(req.params.problemId), req.user!.userId);
    res.json({ submissions });
  } catch (err) {
    next(err);
  }
}

export async function getSubmissionHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const submission = await getSubmissionById(String(req.params.id), req.user!.userId);
    res.json({ submission });
  } catch (err) {
    next(err);
  }
}
