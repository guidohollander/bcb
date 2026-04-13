// CHG-0008: Anticoagulant interference safeguards
import { z } from 'zod';

export const anticoagulantTypeSchema = z.enum(['NONE', 'DOAC', 'UFH', 'LMWH', 'WARFARIN', 'UNKNOWN']);

export type AnticoagulantType = z.infer<typeof anticoagulantTypeSchema>;

export const workflowGateSchema = z.enum(['LA_TESTING', 'CLOTTING_FACTOR', 'INHIBITOR_ASSESSMENT']);
export type WorkflowGate = z.infer<typeof workflowGateSchema>;

export const anticoagulantContextSchema = z.object({
  anticoagulant: anticoagulantTypeSchema,
  lastDoseHours: z.number().optional(),
  antiXaLevel: z.number().optional(),
  heparinNeutralized: z.boolean().optional(),
});

export type AnticoagulantContext = z.infer<typeof anticoagulantContextSchema>;

export interface InterferenceDecision {
  allow: boolean;
  rationale: string[];
  requiredActions: string[];
}

const DOAC_BLOCKED_GATES: WorkflowGate[] = ['LA_TESTING', 'CLOTTING_FACTOR', 'INHIBITOR_ASSESSMENT'];

export const evaluateAnticoagulantInterference = (
  context: AnticoagulantContext,
  gate: WorkflowGate,
): InterferenceDecision => {
  const rationale: string[] = [];
  const requiredActions: string[] = [];

  if (context.anticoagulant === 'NONE') {
    rationale.push('No anticoagulant present');
    return { allow: true, rationale, requiredActions };
  }

  if (context.anticoagulant === 'WARFARIN') {
    if (gate === 'CLOTTING_FACTOR') {
      rationale.push('Vitamin K antagonist effect known');
      requiredActions.push('Interpret results relative to INR and dosing history');
      return { allow: true, rationale, requiredActions };
    }
    rationale.push('Warfarin interferes with targeted pathway');
    requiredActions.push('Coordinate with clinical team before proceeding');
    return { allow: false, rationale, requiredActions };
  }

  if (context.anticoagulant === 'LMWH') {
    if (gate === 'CLOTTING_FACTOR') {
      rationale.push('LMWH may influence anti-factor Xa, but factor assays acceptable');
      return { allow: true, rationale, requiredActions };
    }
    rationale.push('LMWH present; ensure timing beyond 12h or anti-Xa minimal');
    requiredActions.push('Delay testing or perform anti-Xa level');
    return { allow: false, rationale, requiredActions };
  }

  if (context.anticoagulant === 'UFH') {
    if (context.heparinNeutralized) {
      rationale.push('UFH neutralized; proceed with caution');
      requiredActions.push('Document neutralization method');
      return { allow: true, rationale, requiredActions };
    }
    rationale.push('UFH present without neutralization');
    requiredActions.push('Apply heparin neutralization or delay testing');
    return { allow: false, rationale, requiredActions };
  }

  if (context.anticoagulant === 'DOAC') {
    if (!DOAC_BLOCKED_GATES.includes(gate)) {
      rationale.push('Gate not affected by DOAC');
      return { allow: true, rationale, requiredActions };
    }
    rationale.push('DOAC present; testing blocked');
    if (!context.antiXaLevel) {
      requiredActions.push('Obtain drug-specific level or wait >48h');
    } else {
      requiredActions.push('Ensure anti-Xa level below detection before testing');
    }
    return { allow: false, rationale, requiredActions };
  }

  rationale.push('Unknown anticoagulant exposure');
  requiredActions.push('Clarify medication history before proceeding');
  return { allow: false, rationale, requiredActions };
};
