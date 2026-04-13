// CHG-0011: Shared Zod schemas for case operations
import { z } from 'zod';
import { caseSchema } from '../../domains/cases';

export const createCaseInputSchema = caseSchema.pick({
  status: true,
  urgency: true,
  suggestedScenario: true,
  // TKT-0082: Add reason for consult field
  reasonForConsult: true,
  externalData: true,
});

export const updateCaseInputSchema = createCaseInputSchema.partial();
export const caseStatusSchema = caseSchema.shape.status;
export const caseIdSchema = z.object({ id: z.string().min(1) });

export type CreateCaseInput = z.infer<typeof createCaseInputSchema>;
export type UpdateCaseInput = z.infer<typeof updateCaseInputSchema>;
