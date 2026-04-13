// CHG-0006: Specimen integrity triage rules
import { z } from 'zod';

export const specimenIntegrityContextSchema = z.object({
  tubeType: z.enum(['citrate', 'other']),
  fillPercentage: z.number(),
  lineDraw: z.boolean(),
  hemolysis: z.boolean(),
  clotsObserved: z.boolean(),
  highHematocrit: z.boolean(),
  transportMinutes: z.number(),
});

export type SpecimenIntegrityContext = z.infer<typeof specimenIntegrityContextSchema>;

export type SpecimenDecision = 'ACCEPT' | 'HOLD_REVIEW' | 'RECOLLECT';

export type SpecimenAssessment = {
  decision: SpecimenDecision;
  reasons: string[];
  nextActions: string[];
};

const MAX_TRANSPORT_MINUTES = 120;
const MIN_FILL_PERCENTAGE = 90;

export function assessSpecimenIntegrity(context: SpecimenIntegrityContext): SpecimenAssessment {
  const reasons: string[] = [];
  const nextActions: string[] = [];

  if (context.tubeType !== 'citrate') {
    reasons.push('INVALID_TUBE_TYPE');
    nextActions.push('Use blue-top citrate tube for coagulation studies');
    return { decision: 'RECOLLECT', reasons, nextActions };
  }

  if (context.fillPercentage < MIN_FILL_PERCENTAGE) {
    reasons.push('INSUFFICIENT_FILL');
    nextActions.push('Recollect specimen ensuring 90% fill');
  }

  if (context.clotsObserved) {
    reasons.push('CLOTS_PRESENT');
    nextActions.push('Recollect specimen; ensure proper mixing');
  }

  if (context.hemolysis) {
    reasons.push('HEMOLYSIS_PRESENT');
    nextActions.push('Assess hemolysis impact; recollect if required');
  }

  if (context.transportMinutes > MAX_TRANSPORT_MINUTES) {
    reasons.push('EXCESSIVE_TRANSPORT_TIME');
    nextActions.push('Recollect specimen; exceed processing limit');
  }

  if (context.highHematocrit) {
    reasons.push('HIGH_HEMATOCRIT_ADJUSTMENT');
    nextActions.push('Consider adjusted citrate volume or consult protocol');
  }

  if (context.lineDraw) {
    reasons.push('LINE_DRAW_RISK');
    nextActions.push('Confirm discard volume; assess heparin contamination');
  }

  if (reasons.includes('INSUFFICIENT_FILL') || reasons.includes('CLOTS_PRESENT')) {
    return { decision: 'RECOLLECT', reasons, nextActions };
  }

  if (reasons.length > 0) {
    return { decision: 'HOLD_REVIEW', reasons, nextActions };
  }

  return {
    decision: 'ACCEPT',
    reasons: ['SPECIMEN_ACCEPTABLE'],
    nextActions: ['Proceed with screening assays'],
  };
}
