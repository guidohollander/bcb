// CHG-0061: Traceability header added during drift remediation
import { describe, expect, it } from 'vitest';
import { calculateMixingStudy } from './mixing-study';

describe('calculateMixingStudy', () => {
  it('calculates immediate correction and optional rosner index', () => {
    const result = calculateMixingStudy({
      patientValue: 60,
      mixValue: 40,
      normalControl: 30,
      useRosnerIndex: true,
    });

    expect(result.immediatePercentCorrection).toBe(66.7);
    expect(result.rosnerIndex).toBe(16.7);
  });

  it('calculates incubated correction when provided', () => {
    const result = calculateMixingStudy({
      patientValue: 60,
      mixValue: 40,
      normalControl: 30,
      incubatedPatientValue: 70,
      incubatedMixValue: 55,
      incubatedNormalControl: 30,
    });

    expect(result.incubatedPercentCorrection).toBe(37.5);
  });
});
