import { NextFunction, Request, Response } from 'express';
import { triggerScanSchema, updateSimilarityStatusSchema } from './similarity.schema';
import {
  listSimilarityReports,
  runSimilarityScan,
  updateSimilarityReportStatus,
} from './similarity.service';

export async function triggerScanHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = triggerScanSchema.parse(req.body ?? {});
    const result = await runSimilarityScan(String(req.params.id), req.user!, parsed);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function listSimilarityReportsHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const result = await listSimilarityReports(String(req.params.id), req.user!);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function updateSimilarityStatusHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const parsed = updateSimilarityStatusSchema.parse(req.body);
    const report = await updateSimilarityReportStatus(
      String(req.params.reportId),
      parsed.status,
      req.user!
    );
    res.json({ report });
  } catch (err) {
    next(err);
  }
}
