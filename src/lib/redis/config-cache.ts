// CHG-0005: Versioned configuration cache helpers
import type { RedisClient } from './client';

const CONFIG_PREFIX = 'config:';
const LOCK_PREFIX = 'lock:config:';
const DEFAULT_TTL_SECONDS = 300;

export type ConfigCachePayload<T> = {
  version: string;
  payload: T;
};

export class ConfigCache<T> {
  constructor(private readonly redis: RedisClient) {}

  private key(version: string) {
    return `${CONFIG_PREFIX}${version}`;
  }

  private lockKey(version: string) {
    return `${LOCK_PREFIX}${version}`;
  }

  async get(version: string): Promise<T | null> {
    const data = await this.redis.get(this.key(version));
    if (!data) {
      return null;
    }

    const parsed: ConfigCachePayload<T> = JSON.parse(data) as ConfigCachePayload<T>;
    return parsed.payload;
  }

  async set(version: string, payload: T, ttlSeconds = DEFAULT_TTL_SECONDS): Promise<void> {
    const value: ConfigCachePayload<T> = { version, payload };
    await this.redis.set(this.key(version), JSON.stringify(value), 'EX', ttlSeconds);
  }

  async bust(version: string) {
    await this.redis.del(this.key(version));
  }

  async withLock<R>(version: string, fn: () => Promise<R>, ttlMs = 5000): Promise<R> {
    const lockKey = this.lockKey(version);
    const acquired = await this.redis.set(lockKey, '1', 'PX', ttlMs, 'NX');
    if (!acquired) {
      throw new Error('CONFIG_CACHE_LOCKED');
    }

    try {
      return await fn();
    } finally {
      await this.redis.del(lockKey);
    }
  }
}
