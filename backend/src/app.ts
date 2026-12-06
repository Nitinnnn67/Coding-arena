import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env, isAllowedOrigin } from './config/env';
import { errorHandler } from './middleware/errorHandler';
import { authRouter } from './modules/auth/auth.routes';
import { orgRouter } from './modules/organizations/org.routes';
import { problemsRouter } from './modules/problems/problems.routes';
import { submissionsRouter } from './modules/submissions/submissions.routes';
import { practiceRouter } from './modules/practice/practice.routes';
import { assessmentsRouter } from './modules/assessments/assessments.routes';
import { similarityRouter } from './modules/similarity/similarity.routes';
import { contestsRouter } from './modules/contests/contests.routes';

export const app = express();

app.set('trust proxy', 1);
app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      callback(null, isAllowedOrigin(origin));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));

app.use(
  '/api/',
  rateLimit({
    windowMs: 60 * 1000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'codearena-backend',
    runnerMode: env.codeRunnerMode,
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRouter);
app.use('/api/organizations', orgRouter);
app.use('/api/problems', problemsRouter);
app.use('/api/submissions', submissionsRouter);
app.use('/api/practice', practiceRouter);
app.use('/api/assessments', assessmentsRouter);
app.use('/api/contests', contestsRouter);
app.use('/api', similarityRouter);

app.use(errorHandler);
