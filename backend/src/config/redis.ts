import Redis from 'ioredis';
import { env } from './env';

export const redisConnection = new Redis(env.redisUrl, {
  maxRetriesPerRequest: null,
  lazyConnect: true,
  retryStrategy: (times) => (times > 2 ? null : Math.min(times * 200, 1000)),
});

redisConnection.on('error', (err) => {
  console.warn('[Redis] Connection warning:', err.message);
});
