// CHG-0061: Traceability header added during drift remediation
import { describe, expect, it } from 'vitest';
import {
  blankNewCaseDraft,
  buildCreateCasePayload,
  buildSampleNewCaseDraft,
  getStepErrors,
} from './new-case-wizard-schema';

describe('new-case-wizard-schema', () => {
  it('returns validation errors for missing required step-one fields', () => {
    const errors = getStepErrors(0, {
      ...blankNewCaseDraft,
      patientId: '',
      mrn: '',
    });

    expect(errors.patientId).toContain('required');
    expect(errors.mrn).toContain('required');
  });

  it('returns validation errors for invalid specimen values on step three', () => {
    const errors = getStepErrors(2, {
      ...buildSampleNewCaseDraft(),
      collectionTime: '',
      fillPercentage: '110',
      transportMinutes: '-1',
    });

    expect(errors.collectionTime).toContain('required');
    expect(errors.fillPercentage).toContain('at most 100');
    expect(errors.transportMinutes).toContain('at least 0');
  });

  it('builds a valid create-case payload from draft data', () => {
    const payload = buildCreateCasePayload({
      ...buildSampleNewCaseDraft(),
      patientId: 'PAT-001',
      mrn: 'MRN-001',
      collectionTime: '2026-04-11T10:00:00.000Z',
      fillPercentage: '95',
      transportMinutes: '30',
      ptInrValue: '1.4',
      apttValue: '38',
      fibrinogenValue: '1.7',
      indication: 'Bleeding evaluation',
    });

    expect(payload.externalData.patientId).toBe('PAT-001');
    expect(payload.externalData.assays.ptInr?.value).toBe(1.4);
    expect(payload.externalData.assays.aptt?.value).toBe(38);
    expect(payload.externalData.assays.fibrinogen?.value).toBe(1.7);
  });

  it('builds unique sample identifiers for each sample draft', () => {
    const first = buildSampleNewCaseDraft();
    const second = buildSampleNewCaseDraft();

    expect(first.patientId).toMatch(/^PAT-2026-/);
    expect(first.mrn).toMatch(/^MRN-2026-/);
    expect(first.encounterId).toMatch(/^ENC-2026-/);
    expect(first.patientId).not.toBe(second.patientId);
    expect(first.mrn).not.toBe(second.mrn);
    expect(first.encounterId).not.toBe(second.encounterId);
  });
});
