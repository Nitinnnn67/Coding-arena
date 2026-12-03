import { NextFunction, Request, Response } from 'express';
import { Difficulty } from '@prisma/client';
import {
  addTestCasesSchema,
  createProblemSchema,
  updateProblemSchema,
} from './problems.schema';
import {
  addProblemTestCases,
  createProblem,
  deleteProblem,
  getProblemBySlug,
  listProblems,
  updateProblem,
} from './problems.service';

export async function listProblemsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const difficulty = req.query.difficulty as Difficulty | undefined;
    const topic = req.query.topic as string | undefined;
    const search = req.query.search as string | undefined;

    const problems = await listProblems({
      difficulty: difficulty && ['EASY', 'MEDIUM', 'HARD'].includes(difficulty) ? difficulty : undefined,
      topic: topic || undefined,
      search: search || undefined,
      user: req.user,
    });
    res.json({ problems });
  } catch (err) {
    next(err);
  }
}

export async function getProblemHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const includeHidden = req.query.includeHidden === 'true';
    const problem = await getProblemBySlug(String(req.params.slug), req.user, includeHidden);
    res.json({ problem });
  } catch (err) {
    next(err);
  }
}

export async function createProblemHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = createProblemSchema.parse(req.body);
    const problem = await createProblem(parsed, req.user!);
    res.status(201).json({ problem });
  } catch (err) {
    next(err);
  }
}

export async function updateProblemHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = updateProblemSchema.parse(req.body);
    const problem = await updateProblem(String(req.params.id), parsed, req.user!);
    res.json({ problem });
  } catch (err) {
    next(err);
  }
}

export async function deleteProblemHandler(req: Request, res: Response, next: NextFunction) {
  try {
    await deleteProblem(String(req.params.id), req.user!);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function addTestCasesHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = addTestCasesSchema.parse(req.body);
    const testCases = await addProblemTestCases(String(req.params.id), parsed.testCases, req.user!);
    res.status(201).json({ testCases });
  } catch (err) {
    next(err);
  }
}
