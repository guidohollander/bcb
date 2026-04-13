// CHG-0061: Traceability header added during drift remediation
import { describe, expect, it } from 'vitest';
import { canTransitionStatus, requiresOverrideRationale } from './transitions';

describe('case transitions', () => {
  it('allows configured transitions only', () => {
    expect(canTransitionStatus('OPEN', 'IN_PROGRESS')).toBe(true);
    expect(canTransitionStatus('ESCALATED', 'OPEN')).toBe(false);
  });

  it('requires rationale when reopening a closed case', () => {
    expect(requiresOverrideRationale('CLOSED', 'OPEN')).toBe(true);
  });
});
