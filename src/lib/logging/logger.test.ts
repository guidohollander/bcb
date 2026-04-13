// CHG-0003: Tests for logger factory
import { describe, expect, it } from 'vitest';
import { logger, sensitivePaths } from './logger';

describe('logger', () => {
  it('exposes a pino logger with default level', () => {
    expect(logger.level).toBe('debug');
  });

  it('exposes redaction paths', () => {
    expect(sensitivePaths).toContain('password');
  });
});
