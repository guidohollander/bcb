// CHG-0005: Tests for Redis client factory
import { describe, expect, it, vi } from 'vitest';
import { getRedisClient, redisHealthCheck, disconnectRedis } from './client';

vi.mock('ioredis', () => {
  class RedisMock {
    public url: string;

    constructor(url: string) {
      this.url = url;
    }

    connect = vi.fn(() => Promise.resolve());

    ping = vi.fn(() => Promise.resolve('PONG'));

    quit = vi.fn(() => Promise.resolve());

    set = vi.fn();

    get = vi.fn();

    del = vi.fn();
  }
  return { default: RedisMock };
});

describe('Redis client factory', () => {
  it('memoizes client', async () => {
    const first = await getRedisClient();
    const second = await getRedisClient();

    expect(first).toBe(second);
    await disconnectRedis();
  });

  it('reports health status', async () => {
    const client = await getRedisClient();
    const health = await redisHealthCheck(client);

    expect(health.status).toBe('up');
    await disconnectRedis();
  });
});
