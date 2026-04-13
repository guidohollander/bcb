// CHG-0012: Workflow request schemas
import { z } from 'zod';

export const specimenIntegrityInputSchema = z.object({
  tubeType: z.enum(['citrate', 'other']),
  fillPercentage: z.number(),
  lineDraw: z.boolean(),
  hemolysis: z.boolean(),
  clotsObserved: z.boolean(),
  highHematocrit: z.boolean(),
  transportMinutes: z.number(),
});

export const screeningInputSchema = z.object({
  ptProlonged: z.boolean(),
  apttProlonged: z.boolean(),
  anticoagulant: z.enum(['NONE', 'DOAC', 'UFH', 'LMWH', 'WARFARIN', 'UNKNOWN']),
  thrombinTimeAvailable: z.boolean(),
  antiXaAvailable: z.boolean(),
  mixingStudyImmediate: z.boolean(),
  mixingStudyIncubated: z.boolean(),
});

export const anticoagulantRequestSchema = z.object({
  caseId: z.string().min(1),
  context: z.object({
    anticoagulant: z.enum(['NONE', 'DOAC', 'UFH', 'LMWH', 'WARFARIN', 'UNKNOWN']),
    lastDoseHours: z.number().optional(),
    antiXaLevel: z.number().optional(),
    heparinNeutralized: z.boolean().optional(),
  }),
  gate: z.enum(['LA_TESTING', 'CLOTTING_FACTOR', 'INHIBITOR_ASSESSMENT']),
});

export const dicRequestSchema = z.object({
  caseId: z.string().min(1),
  input: z.object({
    eligibilityConfirmed: z.boolean(),
    plateletCount: z.number(),
    ptProlongationSeconds: z.number(),
    fibrinMarkers: z.enum(['normal', 'moderate', 'strong']),
    fibrinogen: z.number(),
  }),
});

export const majorHemorrhageRequestSchema = z.object({
  caseId: z.string().min(1),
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

export const specimenIntegrityRequestSchema = z.object({
  caseId: z.string().min(1),
  input: specimenIntegrityInputSchema,
});

export const screeningRequestSchema = z.object({
  caseId: z.string().min(1),
  input: screeningInputSchema,
});
