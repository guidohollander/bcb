// CHG-0002: Tests for case domain schemas
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import {
  anticoagulantTypeSchema,
  assayResultsSchema,
  caseSchema,
  caseScenarioSchema,
  caseStatusSchema,
  caseUrgencySchema,
  ddimerUnitSchema,
  specimenMetadataSchema,
} from './types';

describe('case domain schemas', () => {
  const basePayload = {
    status: 'OPEN',
    urgency: 'STAT',
    scenario: 'ABNORMAL_SCREENING',
    externalData: {
      patientId: '123',
      mrn: 'MRN-001',
      encounterId: 'ENC-1',
      orderingProvider: 'Dr. Hemostasis',
      anticoagulant: {
        type: 'NONE',
        lastDoseAt: new Date().toISOString(),
        source: 'patient',
        comments: 'no anticoagulants',
      },
      specimen: {
        collectionTime: new Date().toISOString(),
        tubeType: 'citrate',
        fillPercentage: 90,
        lineDraw: false,
        hemolysis: false,
        clotsObserved: false,
        highHematocritFlag: false,
        transportMinutes: 30,
      },
      assays: {
        ptInr: { value: 1.1, unit: 'ratio' },
        aptt: { value: 32, unit: 's' },
      },
      clinicalContext: {
        indication: 'pre-op',
        bleedingSymptoms: false,
        thromboticRisk: true,
      },
    },
    internalComputed: {
      flags: [],
    },
    workflows: {},
  } as const;

  it('accepts a valid case payload', () => {
    expect(() => caseSchema.parse(basePayload)).not.toThrow();
  });

  it('rejects missing required identifiers', () => {
    expect(() =>
      caseSchema.parse(
        z.object({
          status: z.literal('OPEN'),
          urgency: z.literal('STAT'),
          scenario: z.literal('ABNORMAL_SCREENING'),
          externalData: z.object({}).parse({}),
          internalComputed: { flags: [] },
          workflows: {},
        }),
      ),
    ).toThrow();
  });

  it('validates specimen metadata ranges', () => {
    expect(() =>
      specimenMetadataSchema.parse({
        collectionTime: new Date().toISOString(),
        tubeType: 'citrate',
        fillPercentage: 150,
        lineDraw: false,
        hemolysis: false,
        clotsObserved: false,
        highHematocritFlag: false,
        transportMinutes: 30,
      }),
    ).toThrow();
  });

  it('enforces ddimer unit enum', () => {
    expect(() => ddimerUnitSchema.parse('FEU')).not.toThrow();
    expect(() => ddimerUnitSchema.parse('INVALID')).toThrow();
  });

  it('enforces anticoagulant enum values', () => {
    expect(() => anticoagulantTypeSchema.parse('DOAC_APIXABAN')).not.toThrow();
    expect(() => anticoagulantTypeSchema.parse('HEPARIN_UNKNOWN')).toThrow();
  });

  it('captures optional assay values correctly', () => {
    const parsed = assayResultsSchema.parse({
      tt: { value: 23, unit: 's' },
    });

    expect(parsed.tt?.value).toBe(23);
    expect(parsed.ptInr).toBeUndefined();
  });

  it('guards case status transitions to known set', () => {
    expect(() => caseStatusSchema.parse('CLOSED')).not.toThrow();
    expect(() => caseStatusSchema.parse('DEFERRED')).toThrow();
  });

  it('denies invalid urgency labels', () => {
    expect(() => caseUrgencySchema.parse('PRIORITY')).not.toThrow();
    expect(() => caseUrgencySchema.parse('EMERGENCY')).toThrow();
  });

  it('enforces scenario domain', () => {
    expect(() => caseScenarioSchema.parse('SUSPECTED_DIC')).not.toThrow();
    expect(() => caseScenarioSchema.parse('SCREENING_ONLY')).toThrow();
  });
});
