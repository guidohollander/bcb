// CHG-0001: Tests for isNonEmptyString utility
import { describe, expect, it } from 'vitest';
import { isNonEmptyString } from './isNonEmptyString';

describe('isNonEmptyString', () => {
  it('returns true for non-empty trimmed strings', () => {
    expect(isNonEmptyString('coagulation')).toBe(true);
    expect(isNonEmptyString('  buddy  ')).toBe(true);
  });

  it('returns false for empty or whitespace-only strings', () => {
    expect(isNonEmptyString('')).toBe(false);
    expect(isNonEmptyString('   ')).toBe(false);
  });

  it('returns false for non-string values', () => {
    expect(isNonEmptyString(null)).toBe(false);
    expect(isNonEmptyString(undefined)).toBe(false);
    expect(isNonEmptyString(42)).toBe(false);
    expect(isNonEmptyString({})).toBe(false);
  });
});
