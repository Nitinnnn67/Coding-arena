import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config();

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const isLocal = trimmed.startsWith('localhost') || !trimmed.includes('.');
  return `${isLocal ? 'http' : 'https'}://${trimmed}`;
}

const rawClientUrl = process.env.CLIENT_URL ?? 'http://localhost:5173';
const clientOrigins = rawClientUrl
  .split(',')
  .map(normalizeUrl)
  .filter(Boolean);

export const env = {
  port: Number(process.env.PORT ?? 5000),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  clientUrl: clientOrigins[0] ?? 'http://localhost:5173',
  clientOrigins: clientOrigins.length > 0 ? clientOrigins : ['http://localhost:5173'],
  databaseUrl: process.env.DATABASE_URL ?? '',
  redisUrl: process.env.REDIS_URL ?? 'redis://localhost:6379',
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET ?? 'dev-access-secret-change-in-prod',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET ?? 'dev-refresh-secret-change-in-prod',
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN ?? '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '7d',
  codeRunnerMode: process.env.CODE_RUNNER_MODE ?? 'local',
  judge0Url: normalizeUrl(process.env.JUDGE0_URL ?? 'http://localhost:2358'),
  intelligenceServiceUrl: normalizeUrl(
    process.env.INTELLIGENCE_SERVICE_URL ?? 'http://localhost:8000'
  ),
};
