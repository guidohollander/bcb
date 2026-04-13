// CHG-0006: Tests for specimen integrity rules
import { describe, expect, it } from 'vitest';
import { assessSpecimenIntegrity, specimenIntegrityContextSchema } from './specimen-integrity';

describe('assessSpecimenIntegrity', () => {
  const baseContext = specimenIntegrityContextSchema.parse({
    tubeType: 'citrate',
    fillPercentage: 95,
    lineDraw: false,
    hemolysis: false,
    clotsObserved: false,
    highHematocrit: false,
    transportMinutes: 60,
  });

  it('accepts specimen meeting all criteria', () => {
    const assessment = assessSpecimenIntegrity(baseContext);

    expect(assessment.decision).toBe('ACCEPT');
    expect(assessment.reasons).toContain('SPECIMEN_ACCEPTABLE');
  });

  it('recollects when tube type invalid', () => {
    const assessment = assessSpecimenIntegrity({ ...baseContext, tubeType: 'other' });

    expect(assessment.decision).toBe('RECOLLECT');
    expect(assessment.reasons).toContain('INVALID_TUBE_TYPE');
  });

  it('recollects when fill insufficient', () => {
    const assessment = assessSpecimenIntegrity({ ...baseContext, fillPercentage: 70 });

    expect(assessment.decision).toBe('RECOLLECT');
    expect(assessment.reasons).toContain('INSUFFICIENT_FILL');
  });

  it('recollects when clots observed', () => {
    const assessment = assessSpecimenIntegrity({ ...baseContext, clotsObserved: true });

    expect(assessment.decision).toBe('RECOLLECT');
    expect(assessment.reasons).toContain('CLOTS_PRESENT');
  });

  it('holds for review when transport time exceeded', () => {
    const assessment = assessSpecimenIntegrity({ ...baseContext, transportMinutes: 300 });

    expect(assessment.decision).toBe('HOLD_REVIEW');
    expect(assessment.reasons).toContain('EXCESSIVE_TRANSPORT_TIME');
  });

  it('lists high hematocrit advisory', () => {
    const assessment = assessSpecimenIntegrity({ ...baseContext, highHematocrit: true });

    expect(assessment.decision).toBe('HOLD_REVIEW');
    expect(assessment.reasons).toContain('HIGH_HEMATOCRIT_ADJUSTMENT');
  });

  it('flags line draw risk', () => {
    const assessment = assessSpecimenIntegrity({ ...baseContext, lineDraw: true });

    expect(assessment.decision).toBe('HOLD_REVIEW');
    expect(assessment.reasons).toContain('LINE_DRAW_RISK');
  });
});
