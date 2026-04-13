// CHG-0005: Redis client factory and health checks
import Redis from 'ioredis';

const DEFAULT_REDIS_URL = process.env.REDIS_URL ?? 'redis://127.0.0.1:6379';
let cachedClient: Redis | undefined;

export type RedisClient = Redis;

export const getRedisClient = async (): Promise<RedisClient> => {
  if (cachedClient) {
    return cachedClient;
  }

  const client = new Redis(DEFAULT_REDIS_URL, {
    lazyConnect: true,
  });

  await client.connect();
  cachedClient = client;
  return client;
};

export const redisHealthCheck = async (client?: RedisClient) => {
  const instance = client ?? (await getRedisClient());
  const start = process.hrtime.bigint();
  const reply = await instance.ping();
  const latencyMs = Number(process.hrtime.bigint() - start) / 1_000_000;

  return {
    status: reply === 'PONG' ? 'up' : 'down',
    latencyMs,
  };
};

export const disconnectRedis = async () => {
  if (cachedClient) {
    await cachedClient.quit();
    cachedClient = undefined;
  }
};

export const getRedisUrl = () => DEFAULT_REDIS_URL;
