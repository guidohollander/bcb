// CHG-0061: Traceability header added during drift remediation
import { describe, expect, it } from 'vitest';
import { assertHttpsUrl, sanitizeRecord, sanitizeText } from './sanitize';

describe('sanitize helpers', () => {
  it('removes angle brackets and trims text', () => {
    expect(sanitizeText('  <script>alert(1)</script>  ')).toBe('scriptalert(1)/script');
  });

  it('sanitizes string values in records', () => {
    expect(sanitizeRecord({ note: '<b>test</b>', keep: 1 })).toEqual({ note: 'btest/b', keep: 1 });
  });

  it('accepts https urls and rejects http urls', () => {
    expect(assertHttpsUrl('https://example.com/api')).toBe('https://example.com/api');
    expect(() => assertHttpsUrl('http://example.com/api')).toThrow(/HTTPS_ONLY/);
  });
});
