// CHG-0007: Tests for PT/aPTT screening rules
import { describe, expect, it } from 'vitest';
import { assessScreening } from './screening';

describe('assessScreening', () => {
  const baseInput = {
    ptProlonged: false,
    apttProlonged: false,
    anticoagulant: 'NONE' as const,
    thrombinTimeAvailable: true,
    antiXaAvailable: true,
    mixingStudyImmediate: false,
    mixingStudyIncubated: false,
    confidenceLevel: 'HIGH' as const,
    recommendedNextTest: 'NONE' as const,
    mixingTiming: 'NOT_REQUIRED' as const,
    inhibitorSuspected: false,
  };

  it('returns normal pattern when no prolongations', () => {
    const assessment = assessScreening(baseInput);

    expect(assessment.pattern).toBe('NORMAL');
    expect(assessment.reasons).toContain('NO_SCREEN_ABNORMALITY');
  });

  it('flags isolated PT prolongation', () => {
    const assessment = assessScreening({ ...baseInput, ptProlonged: true });

    expect(assessment.pattern).toBe('ISOLATED_PT');
    expect(assessment.reasons).toContain('ISOLATED_PT_PROLONGATION');
  });

  it('adds mixing prompts when isolated APTT and no anticoagulant', () => {
    const assessment = assessScreening({ ...baseInput, apttProlonged: true });

    expect(assessment.pattern).toBe('ISOLATED_APTT');
    const promptActions = assessment.prompts.map((p) => p.action);
    expect(promptActions).toContain('Perform immediate mixing study');
    expect(promptActions).toContain('Perform incubated mixing study');
  });

  it('blocks mixing when DOAC present', () => {
    const assessment = assessScreening({ ...baseInput, apttProlonged: true, anticoagulant: 'DOAC' });

    expect(assessment.reasons).toContain('MIXING_BLOCKED_BY_ANTICOAGULANT');
    expect(assessment.prompts.some((p) => p.requires?.includes('ANTICOAGULANT_REVIEW'))).toBe(true);
  });

  it('handles combined PT and APTT prolongation with DOAC', () => {
    const assessment = assessScreening({
      ...baseInput,
      ptProlonged: true,
      apttProlonged: true,
      anticoagulant: 'DOAC',
    });

    expect(assessment.pattern).toBe('BOTH_PROLONGED');
    expect(assessment.reasons).toContain('DOAC_PRESENT');
    expect(assessment.prompts.some((p) => p.requires?.includes('ANTI_XA'))).toBe(true);
  });
});
