// CHG-0002: Core TypeScript types for case domain
import { z } from 'zod';

const dateLikeSchema = z.union([z.date(), z.coerce.date()]);

const referenceIntervalSchema = z.object({
  lower: z.number().nullable().optional(),
  upper: z.number().nullable().optional(),
  unit: z.string(),
  notes: z.string().nullable().optional(),
});

const assayValueSchema = z.object({
  value: z.number(),
  unit: z.string(),
  reference: referenceIntervalSchema.nullable().optional(),
  method: z.string().nullable().optional(),
  instrument: z.string().nullable().optional(),
});

export const ddimerUnitSchema = z.enum(['FEU', 'DDU']);

export const ddimerResultSchema = z.object({
  value: z.number(),
  unit: ddimerUnitSchema,
  platform: z.string().nullable().optional(),
  reference: referenceIntervalSchema.nullable().optional(),
});

export const assayResultsSchema = z.object({
  ptInr: assayValueSchema.nullable().optional(),
  aptt: assayValueSchema.nullable().optional(),
  tt: assayValueSchema.nullable().optional(),
  fibrinogen: assayValueSchema.nullable().optional(),
  antiXa: assayValueSchema.nullable().optional(),
  dDimer: ddimerResultSchema.nullable().optional(),
  plateletCount: assayValueSchema.nullable().optional(),
  fibrinMarkers: assayValueSchema.nullable().optional(),
});

export const clinicalContextSchema = z.object({
  indication: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  bleedingSymptoms: z.boolean().nullable().optional(),
  thromboticRisk: z.boolean().nullable().optional(),
  dicRiskFactors: z.boolean().nullable().optional(),
  pregnancyStatus: z.boolean().nullable().optional(),
  location: z.string().nullable().optional(),
});

export const anticoagulantTypeSchema = z.enum([
  'NONE',
  'DOAC_APIXABAN',
  'DOAC_RIVAROXABAN',
  'DOAC_DABIGATRAN',
  'UFH',
  'LMWH',
  'WARFARIN',
  'UNKNOWN',
]);

export const anticoagulantExposureSchema = z.object({
  type: anticoagulantTypeSchema,
  lastDoseAt: dateLikeSchema.nullable().optional(),
  source: z.string().nullable().optional(),
  comments: z.string().nullable().optional(),
  verifiedBy: z.string().nullable().optional(),
});

export const specimenMetadataSchema = z.object({
  collectionTime: dateLikeSchema,
  tubeType: z.string().min(1),
  fillPercentage: z.number().min(0).max(100),
  lineDraw: z.boolean().default(false),
  hemolysis: z.boolean().default(false),
  clotsObserved: z.boolean().default(false),
  highHematocritFlag: z.boolean().default(false),
  transportMinutes: z.number().int().nonnegative(),
});

export const externalDataSchema = z.object({
  patientId: z.string().min(1),
  mrn: z.string().min(1),
  encounterId: z.string().optional(),
  orderingProvider: z.string().optional(),
  anticoagulant: anticoagulantExposureSchema,
  specimen: specimenMetadataSchema,
  assays: assayResultsSchema,
  clinicalContext: clinicalContextSchema,
});

export const mixingStudyPlanSchema = z.object({
  immediateRequired: z.boolean(),
  incubatedRequired: z.boolean(),
  rosnerIndex: z.boolean().default(false),
  notes: z.string().nullable().optional(),
});

export const mixingStudyOutcomeSchema = z.object({
  immediateCorrection: z.number().optional(),
  incubatedCorrection: z.number().optional(),
  rosnerIndex: z.number().optional(),
  interpretation: z.string().optional(),
});

export const dicScoreSchema = z.object({
  plateletsComponent: z.number().int().min(0),
  ptComponent: z.number().int().min(0),
  fibrinMarkersComponent: z.number().int().min(0),
  fibrinogenComponent: z.number().int().min(0),
  total: z.number().int().min(0),
});

export const dicTrendSchema = z.object({
  previousScores: z.array(z.number().int()),
  lastUpdated: dateLikeSchema,
});

export const anticoagulantImpactSchema = z.object({
  isTestingBlocked: z.boolean(),
  details: z.array(z.string()),
});

export const majorHemorrhageStateSchema = z.object({
  activatedAt: dateLikeSchema.optional(),
  cadenceMinutes: z.number().int().positive().optional(),
  triggersAcknowledged: z.array(z.string()).default([]),
});

export const internalComputedSchema = z.object({
  ptRatio: z.number().nullable().optional(),
  apttRatio: z.number().nullable().optional(),
  mixingStudyRequired: z.boolean().nullable().optional(),
  mixingStudyOutcome: mixingStudyOutcomeSchema.nullable().optional(),
  dicScore: dicScoreSchema.nullable().optional(),
  anticoagulantImpact: anticoagulantImpactSchema.nullable().optional(),
  majorHemorrhageState: majorHemorrhageStateSchema.nullable().optional(),
  flags: z.array(z.string()).default([]),
});

export const overrideDecisionSchema = z.preprocess(
  (val) => {
    // If value is null/undefined, return default object
    if (!val || typeof val !== 'object') {
      return { enabled: false, rationale: '' };
    }
    // Clean undefined values to let defaults apply
    const obj = val as Record<string, unknown>;
    return {
      enabled: obj.enabled === undefined ? false : obj.enabled,
      rationale: obj.rationale === undefined ? '' : obj.rationale,
      verifiedBy: obj.verifiedBy,
      verifiedAt: obj.verifiedAt,
    };
  },
  z.object({
    enabled: z.boolean(),
    rationale: z.string(),
    verifiedBy: z.string().nullable().optional(),
    verifiedAt: dateLikeSchema.nullable().optional(),
  })
);

export const specimenDecisionSchema = z.enum(['ACCEPT', 'HOLD_REVIEW', 'RECOLLECT']);

export const screeningPatternSchema = z.enum([
  'ISOLATED_APTT',
  'ISOLATED_PT',
  'BOTH_PROLONGED',
  'NORMAL',
  'UNINTERPRETABLE',
]);

export const screeningWorkflowSchema = z.object({
  pattern: screeningPatternSchema.optional(),
  reflexActions: z.array(z.string()).default([]),
  ttPrompt: z.boolean().optional(),
  antiXaPrompt: z.boolean().optional(),
  mixingStudyPlan: mixingStudyPlanSchema.nullable().optional(),
  interpretation: z.string().optional(),
  // TKT-0090: Add confidenceLevel field
  confidenceLevel: z.string().optional(),
  override: overrideDecisionSchema.nullable().optional(),
  interpretiveComment: z.string().nullable().optional(),
  commentStakeholder: z.string().nullable().optional(),
});

export const specimenIntegrityWorkflowSchema = z.object({
  decision: specimenDecisionSchema,
  reasons: z.array(z.string()).nonempty(),
  recommendations: z.array(z.string()),
  override: overrideDecisionSchema.nullable().optional(),
  interpretiveComment: z.string().nullable().optional(),
  commentStakeholder: z.string().nullable().optional(),
});

export const anticoagulantWorkflowSchema = z.object({
  exposureType: anticoagulantTypeSchema.optional(),
  allowTesting: z.boolean(),
  rationale: z.string(),
  requiredActions: z.array(z.string()),
  interpretiveComment: z.string().nullable().optional(),
  commentStakeholder: z.string().nullable().optional(),
});

export const dicWorkflowSchema = z.object({
  eligibilityConfirmed: z.boolean(),
  score: dicScoreSchema,
  interpretation: z.string(),
  trend: dicTrendSchema.nullable().optional(),
  interpretiveComment: z.string().nullable().optional(),
  commentStakeholder: z.string().nullable().optional(),
});

export const hemorrhageTriggerSchema = z.object({
  name: z.string(),
  threshold: z.number(),
  unit: z.string(),
  exceeded: z.boolean(),
  timestamp: dateLikeSchema,
});

export const callLogEntrySchema = z.object({
  timestamp: dateLikeSchema,
  contact: z.string(),
  details: z.string(),
  outcome: z.string().optional(),
});

export const hemorrhageWorkflowSchema = z.object({
  activatedAt: dateLikeSchema.optional(),
  triggers: z.array(hemorrhageTriggerSchema),
  cadenceMinutes: z.number().int().positive().optional(),
  callLog: z.array(callLogEntrySchema),
  override: overrideDecisionSchema.nullable().optional(),
  interpretiveComment: z.string().nullable().optional(),
  commentStakeholder: z.string().nullable().optional(),
});

export const caseWorkflowsSchema = z.object({
  specimenIntegrity: specimenIntegrityWorkflowSchema.nullable().optional(),
  screening: screeningWorkflowSchema.nullable().optional(),
  anticoagulant: anticoagulantWorkflowSchema.nullable().optional(),
  dic: dicWorkflowSchema.nullable().optional(),
  hemorrhage: hemorrhageWorkflowSchema.nullable().optional(),
});

export const alertTypeSchema = z.enum([
  'CRITICAL_VALUE',
  'SPECIMEN_REJECTION',
  'PROTOCOL_UPDATE',
  'MAJOR_HEMORRHAGE',
]);

export const alertSchema = z.object({
  type: alertTypeSchema,
  message: z.string(),
  createdAt: dateLikeSchema.default(() => new Date()),
  acknowledgedBy: z.string().nullable().optional(),
  acknowledgedAt: dateLikeSchema.nullable().optional(),
});

export const auditEventSchema = z.enum([
  'CASE_CREATED',
  'WORKFLOW_COMPLETED',
  'STATUS_CHANGED',
  'OVERRIDE_ENTERED',
  'ALERT_ACKNOWLEDGED',
  'OUTPUT_GENERATED',
]);

export const auditEntrySchema = z.object({
  id: z.string(),
  eventType: auditEventSchema,
  createdAt: dateLikeSchema,
  userId: z.string().nullable().optional(),
  metadata: z.unknown(),
});

export const standardizedOutputsSchema = z.object({
  comments: z.array(z.string()).default([]),
  reportNote: z.string().nullable().optional(),
});

export const caseStatusSchema = z.enum(['OPEN', 'IN_PROGRESS', 'ESCALATED', 'CLOSED']);

export const caseUrgencySchema = z.enum(['ROUTINE', 'PRIORITY', 'STAT']);

export const caseScenarioSchema = z.enum([
  'ABNORMAL_SCREENING',
  'ANTICOAGULANT_QUESTION',
  'SPECIMEN_CAUTION',
  'MAJOR_HEMORRHAGE',
  'SUSPECTED_DIC',
]);

export const caseSchema = z.object({
  id: z.string().optional(),
  createdAt: dateLikeSchema.optional(),
  updatedAt: dateLikeSchema.optional(),
  status: caseStatusSchema,
  urgency: caseUrgencySchema,
  suggestedScenario: caseScenarioSchema.optional(),
  confirmedScenario: caseScenarioSchema.optional(),
  // TKT-0082: Add reason for consult field
  reasonForConsult: z.string().optional(),
  externalData: externalDataSchema,
  internalComputed: internalComputedSchema.nullable().optional(),
  standardizedOutputs: standardizedOutputsSchema.nullable().optional(),
  workflows: caseWorkflowsSchema.nullable().optional(),
  auditTrail: z.array(auditEntrySchema).default([]),
  alerts: z.array(alertSchema).default([]),
  archived: z.boolean().default(false),
});

export type Case = z.infer<typeof caseSchema>;
