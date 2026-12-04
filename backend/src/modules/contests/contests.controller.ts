import { NextFunction, Request, Response } from 'express';
import { createContestSchema, joinContestSchema } from './contests.schema';
import { getContestLeaderboard } from './contests.scoring';
import {
  createContest,
  getContestCertificate,
  joinContest,
  listContests,
} from './contests.service';

export async function listContestsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const contests = await listContests(req.user);
    res.json({ contests });
  } catch (err) {
    next(err);
  }
}

export async function createContestHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = createContestSchema.parse(req.body);
    const contest = await createContest(parsed, req.user!);
    res.status(201).json({ contest });
  } catch (err) {
    next(err);
  }
}

export async function leaderboardHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await getContestLeaderboard(String(req.params.id), req.user);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function joinContestHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = joinContestSchema.parse(req.body ?? {});
    const data = await joinContest(String(req.params.id), req.user!, parsed);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function certificateHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const certificate = await getContestCertificate(String(req.params.id), req.user!.userId);
    res.json({ certificate });
  } catch (err) {
    next(err);
  }
}
