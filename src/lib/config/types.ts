// CHG-0061: Traceability header added during drift remediation
import { z } from 'zod';

export const assayNoteSchema = z.object({
  assay: z.string().min(1),
  note: z.string().min(1),
  platform: z.string().optional(),
  referenceUnit: z.string().optional(),
});

export const appConfigSchema = z.object({
  protocolVersion: z.string().min(1),
  thresholds: z.object({
    // Basic coagulation thresholds
    fibrinogen: z.number().positive(),
    platelets: z.number().positive(),
    aptt: z.number().positive(),
    pt: z.number().positive(),
    // Screening thresholds
    ptUpperLimit: z.number().positive(),
    apttUpperLimit: z.number().positive(),
    // DIC scoring thresholds (ISTH)
    dicPlateletLow: z.number().positive(),
    dicPlateletVeryLow: z.number().positive(),
    dicPtProlonged: z.number().positive(),
    dicPtVeryProlonged: z.number().positive(),
    dicFibrinogenLow: z.number().positive(),
    // Alert thresholds
    criticalValueThreshold: z.number().positive(),
  }),
  assayNotes: z.array(assayNoteSchema),
});

export type AppConfig = z.infer<typeof appConfigSchema>;

export const defaultAppConfig: AppConfig = {
  protocolVersion: 'Baseline v1',
  thresholds: {
    fibrinogen: 1.5,
    platelets: 75,
    aptt: 80,
    pt: 20,
    // Screening
    ptUpperLimit: 13.5,
    apttUpperLimit: 35,
    // DIC Scoring (ISTH criteria)
    dicPlateletLow: 100,
    dicPlateletVeryLow: 50,
    dicPtProlonged: 3,
    dicPtVeryProlonged: 6,
    dicFibrinogenLow: 1.0,
    // Alerts
    criticalValueThreshold: 100,
  },
  assayNotes: [
    {
      assay: 'PT/INR',
      note: 'Interpret relative to local thromboplastin sensitivity and anticoagulant context.',
      platform: 'Generic coagulation analyzer',
      referenceUnit: 'ratio',
    },
    {
      assay: 'aPTT',
      note: 'Unexpected prolongation should trigger anticoagulant review and mixing-study consideration.',
      platform: 'Generic coagulation analyzer',
      referenceUnit: 'seconds',
    },
    {
      assay: 'Fibrinogen',
      note: 'Major hemorrhage thresholds should be interpreted with local component support policies.',
      platform: 'Clauss method',
      referenceUnit: 'g/L',
    },
    {
      assay: 'D-dimer',
      note: 'Always verify FEU versus DDU before applying thresholds.',
      platform: 'Immunoturbidimetric',
      referenceUnit: 'FEU or DDU',
    },
  ],
};
