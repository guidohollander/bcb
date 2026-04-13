// CHG-0061: Traceability header added during drift remediation
import { describe, expect, it } from 'vitest';
import {
  canAccessConfig,
  canUseWorkflow,
  getRoleFromCookieHeader,
  getRoleFromHeaders,
  getRoleFromSearchParams,
  requireRole,
} from './roles';

describe('roles', () => {
  it('reads roles from headers, cookies and query params', () => {
    expect(getRoleFromHeaders(new Headers({ 'x-app-role': 'admin' }))).toBe('admin');
    expect(getRoleFromHeaders(new Headers({ cookie: 'app-role=chemist' }))).toBe('chemist');
    expect(getRoleFromCookieHeader('app-role=admin; other=value')).toBe('admin');
    expect(getRoleFromSearchParams(new URLSearchParams('role=chemist'))).toBe('chemist');
  });

  it('applies access predicates', () => {
    expect(canAccessConfig('admin')).toBe(true);
    expect(canAccessConfig('technologist')).toBe(false);
    expect(canUseWorkflow('technologist', 'triage')).toBe(true);
    expect(canUseWorkflow('technologist', 'dic')).toBe(false);
  });

  it('throws app error when role is forbidden', () => {
    expect(() => requireRole('technologist', canAccessConfig)).toThrow(/permission/);
  });
});
