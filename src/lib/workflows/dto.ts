// CHG-0012: Workflow request/data transfer schemas
import { z } from 'zod';

export const workflowCaseIdSchema = z.object({
  caseId: z.string().min(1),
});

export const specimenIntegrityInputSchema = z.object({
  tubeType: z.enum(['citrate', 'other']),
  fillPercentage: z.number().min(0).max(100),
  lineDraw: z.boolean(),
  hemolysis: z.boolean(),
  clotsObserved: z.boolean(),
  highHematocrit: z.boolean(),
  transportMinutes: z.number().int().min(0),
});

export const screeningInputSchema = z.object({
  ptProlonged: z.boolean(),
  apttProlonged: z.boolean(),
  anticoagulant: z.enum(['NONE', 'DOAC', 'UFH', 'LMWH', 'WARFARIN', 'UNKNOWN']),
  thrombinTimeAvailable: z.boolean(),
  antiXaAvailable: z.boolean(),
  mixingStudyImmediate: z.boolean(),
  mixingStudyIncubated: z.boolean(),
  // TKT-0080: Enhanced screening fields
  confidenceLevel: z.enum(['LOW', 'MEDIUM', 'HIGH']),
  recommendedNextTest: z.enum(['NONE', 'MIXING_STUDY', 'ANTICOAGULANT_ASSESSMENT', 'FACTOR_ASSAY', 'INHIBITOR_SCREEN', 'DIC_PANEL']),
  mixingTiming: z.enum(['NOW', 'LATER', 'NOT_REQUIRED']),
  inhibitorSuspected: z.boolean(),
});

export const anticoagulantRequestSchema = workflowCaseIdSchema.extend({
  context: z.object({
    anticoagulant: z.enum(['NONE', 'DOAC', 'UFH', 'LMWH', 'WARFARIN', 'UNKNOWN']),
    lastDoseHours: z.number().optional(),
    antiXaLevel: z.number().optional(),
    heparinNeutralized: z.boolean().optional(),
  }),
  gate: z.enum(['LA_TESTING', 'CLOTTING_FACTOR', 'INHIBITOR_ASSESSMENT']),
});

export const dicRequestSchema = workflowCaseIdSchema.extend({
  input: z.object({
    eligibilityConfirmed: z.boolean(),
    plateletCount: z.number(),
    ptProlongationSeconds: z.number(),
    fibrinMarkers: z.enum(['normal', 'moderate', 'strong']),
    fibrinogen: z.number(),
  }),
});

export const majorHemorrhageRequestSchema = workflowCaseIdSchema.extend({
  metrics: z.object({
    fibrinogen: z.number(),
    platelets: z.number(),
    aptt: z.number(),
    pt: z.number(),
    lastLabMinutesAgo: z.number(),
  }),
  config: z
    .object({
      fibrinogenThreshold: z.number().positive(),
      plateletThreshold: z.number().positive(),
      apttThreshold: z.number().positive(),
      ptThreshold: z.number().positive(),
    })
    .optional(),
});

export const majorHemorrhageCallLogRequestSchema = workflowCaseIdSchema.extend({
  entry: z.object({
    timestamp: z.coerce.date(),
    contact: z.string().min(1),
    details: z.string().min(1),
    outcome: z.string().optional(),
  }),
});

export const specimenIntegrityRequestSchema = workflowCaseIdSchema.extend({
  input: specimenIntegrityInputSchema,
});

export const screeningRequestSchema = workflowCaseIdSchema.extend({
  input: screeningInputSchema,
});
