import Redis from 'ioredis';
import { env } from './env';

export const redisConnection = new Redis(env.redisUrl, {
  maxRetriesPerRequest: null,
  lazyConnect: true,
});

redisConnection.on('error', (err) => {
  console.warn('[Redis] Connection warning:', err.message);
});
