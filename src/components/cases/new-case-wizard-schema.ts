// CHG-0061: Traceability header added during drift remediation
import { z } from 'zod';
import { createCaseInputSchema } from '@/lib/services/case-validation';

export const draftStorageKey = 'coagulation-buddy:new-case-draft';

export const newCaseDraftSchema = z.object({
  status: z.enum(['OPEN', 'IN_PROGRESS', 'ESCALATED', 'CLOSED']),
  urgency: z.enum(['ROUTINE', 'PRIORITY', 'STAT']),
  // TKT-0082: Replace scenario first with reason for consult + machine-suggested scenario
  reasonForConsult: z.string(),
  suggestedScenario: z.enum(['ABNORMAL_SCREENING', 'ANTICOAGULANT_QUESTION', 'MAJOR_HEMORRHAGE', 'SUSPECTED_DIC']).optional(),
  confirmedScenario: z.enum(['ABNORMAL_SCREENING', 'ANTICOAGULANT_QUESTION', 'MAJOR_HEMORRHAGE', 'SUSPECTED_DIC']).optional(),
  patientId: z.string(),
  mrn: z.string(),
  encounterId: z.string(),
  orderingProvider: z.string(),
  anticoagulantType: z.enum(['NONE', 'DOAC_APIXABAN', 'DOAC_RIVAROXABAN', 'DOAC_DABIGATRAN', 'UFH', 'LMWH', 'WARFARIN', 'UNKNOWN']),
  lastDoseAt: z.string(),
  anticoagulantSource: z.string(),
  anticoagulantComments: z.string(),
  verifiedBy: z.string(),
  indication: z.string(),
  notes: z.string(),
  bleedingSymptoms: z.boolean(),
  thromboticRisk: z.boolean(),
  dicRiskFactors: z.boolean(),
  pregnancyStatus: z.boolean(),
  location: z.string(),
  collectionTime: z.string(),
  tubeType: z.string(),
  fillPercentage: z.string(),
  lineDraw: z.boolean(),
  hemolysis: z.boolean(),
  clotsObserved: z.boolean(),
  highHematocritFlag: z.boolean(),
  transportMinutes: z.string(),
  // TKT-0082: Enhanced provenance fields
  specimenSource: z.enum(['PERIPHERAL', 'CENTRAL_LINE', 'ARTERIAL', 'UNKNOWN']).optional(),
  exactHematocrit: z.string().optional(),
  processingDelayMinutes: z.string().optional(),
  assayPlatform: z.enum(['SYSMEX', 'STAGO', 'IL', 'BECKMAN', 'OTHER', 'UNKNOWN']).optional(),
  medicationHistorySourceConfidence: z.enum(['HIGH', 'MEDIUM', 'LOW', 'UNKNOWN']).optional(),
  ptInrValue: z.string(),
  ptInrUnit: z.string(),
  apttValue: z.string(),
  apttUnit: z.string(),
  fibrinogenValue: z.string(),
  fibrinogenUnit: z.string(),
  dDimerValue: z.string(),
  dDimerUnit: z.enum(['FEU', 'DDU']),
  thresholdUnit: z.enum(['FEU', 'DDU']),
  ddimerAcknowledged: z.boolean(),
});

export type NewCaseDraft = z.infer<typeof newCaseDraftSchema>;

export const blankNewCaseDraft: NewCaseDraft = {
  status: 'OPEN',
  urgency: 'PRIORITY',
  // TKT-0082: Replace scenario with reason for consult + suggested scenario
  reasonForConsult: '',
  suggestedScenario: undefined,
  confirmedScenario: undefined,
  patientId: '',
  mrn: '',
  encounterId: '',
  orderingProvider: '',
  anticoagulantType: 'NONE',
  lastDoseAt: '',
  anticoagulantSource: '',
  anticoagulantComments: '',
  verifiedBy: '',
  indication: '',
  notes: '',
  bleedingSymptoms: false,
  thromboticRisk: false,
  dicRiskFactors: false,
  pregnancyStatus: false,
  location: '',
  collectionTime: '',
  tubeType: 'citrate',
  fillPercentage: '95',
  lineDraw: false,
  hemolysis: false,
  clotsObserved: false,
  highHematocritFlag: false,
  transportMinutes: '30',
  // TKT-0082: Enhanced provenance fields
  specimenSource: undefined,
  exactHematocrit: '',
  processingDelayMinutes: '',
  assayPlatform: undefined,
  medicationHistorySourceConfidence: undefined,
  ptInrValue: '',
  ptInrUnit: 'ratio',
  apttValue: '',
  apttUnit: 'seconds',
  fibrinogenValue: '',
  fibrinogenUnit: 'g/L',
  dDimerValue: '',
  dDimerUnit: 'FEU',
  thresholdUnit: 'FEU',
  ddimerAcknowledged: false,
};

function createUniqueSuffix() {
  return `${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 1000)
    .toString()
    .padStart(3, '0')}`;
}

export function buildSampleNewCaseDraft(): NewCaseDraft {
  const suffix = createUniqueSuffix();

  return {
    ...blankNewCaseDraft,
    patientId: `PAT-2026-${suffix}`,
    mrn: `MRN-2026-${suffix}`,
    encounterId: `ENC-2026-${suffix}`,
    orderingProvider: 'Dr. Example',
    anticoagulantSource: 'Medication reconciliation',
    anticoagulantComments: 'No active anticoagulant reported at intake.',
    verifiedBy: 'Lab Scientist',
    indication: 'Unexpected bleeding with prolonged aPTT',
    notes: 'Development sample case for workflow validation.',
    bleedingSymptoms: true,
    location: 'Emergency Department',
    collectionTime: '2026-04-11T10:00',
    ptInrValue: '1.3',
    apttValue: '42',
    fibrinogenValue: '1.8',
    dDimerValue: '0.9',
  };
}

const requiredString = (label: string) => z.string().trim().min(1, `${label} is required`);
const numericString = (label: string, options?: { min?: number; max?: number }) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .refine((value) => !Number.isNaN(Number(value)), `${label} must be a number`)
    .refine((value) => (options?.min === undefined ? true : Number(value) >= options.min), `${label} must be at least ${options?.min}`)
    .refine((value) => (options?.max === undefined ? true : Number(value) <= options.max), `${label} must be at most ${options?.max}`);

export const stepOneSchema = newCaseDraftSchema.pick({
  status: true,
  urgency: true,
  // TKT-0082: Replace scenario with reason for consult + confirmed scenario
  reasonForConsult: true,
  suggestedScenario: true,
  confirmedScenario: true,
  patientId: true,
  mrn: true,
  encounterId: true,
  orderingProvider: true,
}).extend({
  patientId: requiredString('Patient ID'),
  mrn: requiredString('MRN'),
  reasonForConsult: requiredString('Reason for consult'),
  confirmedScenario: z.enum(['ABNORMAL_SCREENING', 'ANTICOAGULANT_QUESTION', 'MAJOR_HEMORRHAGE', 'SUSPECTED_DIC']).optional(),
});

export const stepTwoSchema = newCaseDraftSchema.pick({
  anticoagulantType: true,
  lastDoseAt: true,
  anticoagulantSource: true,
  anticoagulantComments: true,
  verifiedBy: true,
  indication: true,
  notes: true,
  bleedingSymptoms: true,
  thromboticRisk: true,
  dicRiskFactors: true,
  pregnancyStatus: true,
  location: true,
});

export const stepThreeSchema = newCaseDraftSchema.pick({
  collectionTime: true,
  tubeType: true,
  fillPercentage: true,
  lineDraw: true,
  hemolysis: true,
  clotsObserved: true,
  highHematocritFlag: true,
  transportMinutes: true,
  // TKT-0082: Enhanced provenance fields
  specimenSource: true,
  exactHematocrit: true,
  processingDelayMinutes: true,
  assayPlatform: true,
  medicationHistorySourceConfidence: true,
}).extend({
  collectionTime: requiredString('Collection time'),
  tubeType: requiredString('Tube type'),
  fillPercentage: numericString('Fill percentage', { min: 0, max: 100 }),
  transportMinutes: numericString('Transport minutes', { min: 0 }),
});

export const stepFourSchema = newCaseDraftSchema.pick({
  ptInrValue: true,
  ptInrUnit: true,
  apttValue: true,
  apttUnit: true,
  fibrinogenValue: true,
  fibrinogenUnit: true,
  dDimerValue: true,
  dDimerUnit: true,
  thresholdUnit: true,
  ddimerAcknowledged: true,
}).superRefine((value, ctx) => {
  const assayPairs = [
    ['ptInrValue', 'ptInrUnit', 'PT/INR'],
    ['apttValue', 'apttUnit', 'aPTT'],
    ['fibrinogenValue', 'fibrinogenUnit', 'Fibrinogen'],
  ] as const;

  assayPairs.forEach(([valueKey, unitKey, label]) => {
    const assayValue = value[valueKey].trim();
    const unitValue = value[unitKey].trim();

    if (assayValue.length > 0 && Number.isNaN(Number(assayValue))) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: [valueKey],
        message: `${label} must be a number`,
      });
    }

    if (assayValue.length > 0 && unitValue.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: [unitKey],
        message: `${label} unit is required`,
      });
    }
  });

  if (value.dDimerValue.trim().length > 0 && Number.isNaN(Number(value.dDimerValue))) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['dDimerValue'],
      message: 'D-dimer must be a number',
    });
  }

  if (value.dDimerUnit !== value.thresholdUnit && !value.ddimerAcknowledged) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['ddimerAcknowledged'],
      message: 'D-dimer unit mismatch requires acknowledgment',
    });
  }
});

export const stepSchemas = [stepOneSchema, stepTwoSchema, stepThreeSchema, stepFourSchema] as const;

const optionalString = (value: string) => {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
};

const optionalNumber = (value: string) => {
  const trimmed = value.trim();
  return trimmed.length > 0 ? Number(trimmed) : undefined;
};

const optionalDate = (value: string) => {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
};

export function buildCreateCasePayload(draft: NewCaseDraft) {
  return createCaseInputSchema.parse({
    status: draft.status,
    urgency: draft.urgency,
    // TKT-0082: Use confirmed scenario or fall back to suggested scenario
    scenario: draft.confirmedScenario || draft.suggestedScenario || 'ABNORMAL_SCREENING',
    reasonForConsult: optionalString(draft.reasonForConsult),
    externalData: {
      patientId: draft.patientId.trim(),
      mrn: draft.mrn.trim(),
      encounterId: optionalString(draft.encounterId),
      orderingProvider: optionalString(draft.orderingProvider),
      anticoagulant: {
        type: draft.anticoagulantType,
        lastDoseAt: optionalDate(draft.lastDoseAt),
        source: optionalString(draft.anticoagulantSource),
        comments: optionalString(draft.anticoagulantComments),
        verifiedBy: optionalString(draft.verifiedBy),
      },
      specimen: {
        collectionTime: draft.collectionTime,
        tubeType: draft.tubeType.trim(),
        fillPercentage: Number(draft.fillPercentage),
        lineDraw: draft.lineDraw,
        hemolysis: draft.hemolysis,
        clotsObserved: draft.clotsObserved,
        highHematocritFlag: draft.highHematocritFlag,
        transportMinutes: Number(draft.transportMinutes),
        // TKT-0082: Enhanced provenance fields
        specimenSource: draft.specimenSource,
        exactHematocrit: optionalNumber(draft.exactHematocrit || ''),
        processingDelayMinutes: optionalNumber(draft.processingDelayMinutes || ''),
        assayPlatform: draft.assayPlatform,
        medicationHistorySourceConfidence: draft.medicationHistorySourceConfidence,
      },
      assays: {
        ...(optionalNumber(draft.ptInrValue) !== undefined
          ? {
              ptInr: {
                value: Number(draft.ptInrValue),
                unit: draft.ptInrUnit.trim(),
              },
            }
          : {}),
        ...(optionalNumber(draft.apttValue) !== undefined
          ? {
              aptt: {
                value: Number(draft.apttValue),
                unit: draft.apttUnit.trim(),
              },
            }
          : {}),
        ...(optionalNumber(draft.fibrinogenValue) !== undefined
          ? {
              fibrinogen: {
                value: Number(draft.fibrinogenValue),
                unit: draft.fibrinogenUnit.trim(),
              },
            }
          : {}),
        ...(optionalNumber(draft.dDimerValue) !== undefined
          ? {
              dDimer: {
                value: Number(draft.dDimerValue),
                unit: draft.dDimerUnit,
              },
            }
          : {}),
      },
      clinicalContext: {
        indication: optionalString(draft.indication),
        notes: optionalString(draft.notes),
        bleedingSymptoms: draft.bleedingSymptoms,
        thromboticRisk: draft.thromboticRisk,
        dicRiskFactors: draft.dicRiskFactors,
        pregnancyStatus: draft.pregnancyStatus,
        location: optionalString(draft.location),
      },
    },
  });
}

export function getStepErrors(stepIndex: number, draft: NewCaseDraft) {
  const schema = stepSchemas[stepIndex];
  const result = schema.safeParse(draft);

  if (result.success) {
    return {} as Record<string, string>;
  }

  return result.error.issues.reduce<Record<string, string>>((accumulator, issue) => {
    const key = String(issue.path[0] ?? 'form');
    if (!accumulator[key]) {
      accumulator[key] = issue.message;
    }
    return accumulator;
  }, {});
}
