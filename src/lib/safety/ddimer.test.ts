// CHG-0061: Traceability header added during drift remediation
import { describe, expect, it } from 'vitest';
import { ddimerAcknowledgmentMessage, detectDdimerMismatch } from './ddimer';

describe('D-dimer safeguards', () => {
  it('detects FEU/DDU mismatch', () => {
    expect(detectDdimerMismatch('FEU', 'DDU')).toBe(true);
    expect(detectDdimerMismatch('FEU', 'FEU')).toBe(false);
  });

  it('creates an acknowledgment message for mismatches', () => {
    expect(ddimerAcknowledgmentMessage('FEU', 'DDU')).toContain('acknowledgment required');
  });
});
