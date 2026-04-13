// CHG-0008: Tests for anticoagulant interference safeguards
import { describe, expect, it } from 'vitest';
import { evaluateAnticoagulantInterference } from './anticoagulant';

describe('evaluateAnticoagulantInterference', () => {
  it('allows when no anticoagulant present', () => {
    const result = evaluateAnticoagulantInterference({ anticoagulant: 'NONE' }, 'LA_TESTING');

    expect(result.allow).toBe(true);
    expect(result.rationale).toContain('No anticoagulant present');
  });

  it('blocks LA testing when DOAC present without anti-Xa level', () => {
    const result = evaluateAnticoagulantInterference({ anticoagulant: 'DOAC' }, 'LA_TESTING');

    expect(result.allow).toBe(false);
    expect(result.rationale).toContain('DOAC present; testing blocked');
  });

  it('allows clotting factor study on warfarin with caution', () => {
    const result = evaluateAnticoagulantInterference({ anticoagulant: 'WARFARIN' }, 'CLOTTING_FACTOR');

    expect(result.allow).toBe(true);
    expect(result.rationale).toContain('Vitamin K antagonist effect known');
  });

  it('blocks UFH without neutralization', () => {
    const result = evaluateAnticoagulantInterference({ anticoagulant: 'UFH' }, 'LA_TESTING');

    expect(result.allow).toBe(false);
    expect(result.requiredActions).toContain('Apply heparin neutralization or delay testing');
  });

  it('allows after UFH neutralization', () => {
    const result = evaluateAnticoagulantInterference({ anticoagulant: 'UFH', heparinNeutralized: true }, 'LA_TESTING');

    expect(result.allow).toBe(true);
    expect(result.requiredActions).toContain('Document neutralization method');
  });

  it('requires anti-Xa level for DOAC before testing', () => {
    const result = evaluateAnticoagulantInterference(
      { anticoagulant: 'DOAC', antiXaLevel: 0.3 },
      'CLOTTING_FACTOR',
    );

    expect(result.allow).toBe(false);
    expect(result.requiredActions.some((action) => action.includes('anti-Xa level'))).toBe(true);
  });
});
