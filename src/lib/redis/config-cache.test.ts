// CHG-0005: Tests for ConfigCache
import { describe, expect, it, vi } from 'vitest';
import type { RedisClient } from './client';
import { ConfigCache } from './config-cache';
import { createMockRedis } from './__mocks__/client';

describe('ConfigCache', () => {
  it('gets and sets values with version encapsulation', async () => {
    const redis = createMockRedis();
    const cache = new ConfigCache<{ foo: string }>(redis as unknown as RedisClient);

    await cache.set('v1', { foo: 'bar' });
    const retrieved = await cache.get('v1');

    expect(retrieved).toEqual({ foo: 'bar' });
  });

  it('returns null when cache miss occurs', async () => {
    const redis = createMockRedis();
    const cache = new ConfigCache(redis as unknown as RedisClient);

    expect(await cache.get('v-missing')).toBeNull();
  });

  it('bust removes versioned value', async () => {
    const redis = createMockRedis();
    const cache = new ConfigCache(redis as unknown as RedisClient);

    await cache.set('v1', { foo: 'bar' });
    await cache.bust('v1');

    expect(await cache.get('v1')).toBeNull();
  });

  it('withLock prevents concurrent access', async () => {
    const redis = createMockRedis();
    const cache = new ConfigCache(redis as unknown as RedisClient);

    const lockSet = vi.fn().mockResolvedValue('OK');
    const lockSetFail = vi.fn().mockResolvedValue(null);
    redis.set.mockImplementationOnce(lockSet).mockImplementationOnce(lockSetFail);

    const result = await cache.withLock('version', async () => Promise.resolve('done'));

    expect(result).toBe('done');
    await expect(cache.withLock('version', async () => Promise.resolve('second'))).rejects.toThrow('CONFIG_CACHE_LOCKED');
  });
});
