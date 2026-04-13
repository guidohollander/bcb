// CHG-0061: Traceability header added during drift remediation
import { describe, expect, it } from 'vitest';
import { securityHeaders } from './headers';

describe('security headers', () => {
  it('defines baseline security headers', () => {
    expect(securityHeaders['x-content-type-options']).toBe('nosniff');
    expect(securityHeaders['x-frame-options']).toBe('DENY');
    expect(securityHeaders['content-security-policy']).toContain("default-src 'self'");
  });
});
