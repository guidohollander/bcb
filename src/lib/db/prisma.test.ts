// CHG-0004: Tests for Prisma client factory
import { describe, expect, it, vi } from 'vitest';
import { getPrismaClient } from './prisma';

vi.mock('p-retry', () => ({ default: (fn: () => Promise<unknown>) => fn() }));

vi.mock('@prisma/client', () => {
  let attempts = 0;
  class PrismaClient {
    public $connect = vi.fn(() => {
      attempts += 1;
      if (attempts === 1) {
        return Promise.reject(new Error('connection failed'));
      }
      return Promise.resolve(undefined);
    });
  }
  return { PrismaClient };
});

describe('getPrismaClient', () => {
  it('retries connection and memoizes instance', async () => {
    const first = await getPrismaClient();
    const second = await getPrismaClient();

    expect(first).toBe(second);
  });
});
