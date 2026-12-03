import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env } from './config/env';
import { errorHandler } from './middleware/errorHandler';
import { authRouter } from './modules/auth/auth.routes';
import { orgRouter } from './modules/organizations/org.routes';
import { problemsRouter } from './modules/problems/problems.routes';
import { submissionsRouter } from './modules/submissions/submissions.routes';

export const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.clientUrl,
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

app.use(errorHandler);
