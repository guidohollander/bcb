// CHG-0010: Major hemorrhage support rules
import { z } from 'zod';

export const triggerConfigSchema = z.object({
  fibrinogenThreshold: z.number().positive(),
  plateletThreshold: z.number().positive(),
  apttThreshold: z.number().positive(),
  ptThreshold: z.number().positive(),
});

export type TriggerConfig = z.infer<typeof triggerConfigSchema>;

export const hemorrhageMetricsSchema = z.object({
  fibrinogen: z.number(),
  platelets: z.number(),
  aptt: z.number(),
  pt: z.number(),
  lastLabMinutesAgo: z.number(),
});

export type HemorrhageMetrics = z.infer<typeof hemorrhageMetricsSchema>;

export interface HemorrhageAssessment {
  triggers: string[];
  nextLabMinutes: number;
  communicationChecklist: string[];
}

const DEFAULT_CONFIG: TriggerConfig = {
  fibrinogenThreshold: 1.5,
  plateletThreshold: 75,
  apttThreshold: 80,
  ptThreshold: 20,
};

const DEFAULT_CADENCE_MINUTES = 30;

export const assessMajorHemorrhage = (
  metrics: HemorrhageMetrics,
  config: TriggerConfig = DEFAULT_CONFIG,
): HemorrhageAssessment => {
  const triggers: string[] = [];
  const checklist = ['Confirm activation time', 'Document communication recipients'];

  if (metrics.fibrinogen < config.fibrinogenThreshold) {
    triggers.push('Fibrinogen below threshold — consider cryoprecipitate');
  }

  if (metrics.platelets < config.plateletThreshold) {
    triggers.push('Platelets below threshold — consider platelet transfusion');
  }

  if (metrics.aptt > config.apttThreshold) {
    triggers.push('aPTT above threshold — evaluate coagulation factor support');
  }

  if (metrics.pt > config.ptThreshold) {
    triggers.push('PT above threshold — evaluate plasma support');
  }

  const nextLabMinutes = Math.max(DEFAULT_CADENCE_MINUTES, metrics.lastLabMinutesAgo + 15);

  checklist.push('Record transfusion products issued');
  checklist.push('Run timer for repeat labs');

  return {
    triggers,
    nextLabMinutes,
    communicationChecklist: checklist,
  };
};
