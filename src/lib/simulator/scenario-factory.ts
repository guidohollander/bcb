// CHG-0071 / TKT-0085: Scenario generators — factory map for all 5 clinical scenarios
// TKT-0105: Added urgency weight selection

import type { ScenarioKey, SimulatedCasePayload, UrgencyLevel, UrgencyWeight } from './types';
import { generateAbnormalScreening } from './gen-screening';
import { generateAnticoagulantQuestion } from './gen-anticoagulant';
import { generateSpecimenCaution } from './gen-specimen';
import { generateSuspectedDIC } from './gen-dic';
import { generateMajorHemorrhage } from './gen-hemorrhage';

const generators: Record<ScenarioKey, () => SimulatedCasePayload> = {
  ABNORMAL_SCREENING: generateAbnormalScreening,
  ANTICOAGULANT_QUESTION: generateAnticoagulantQuestion,
  SPECIMEN_CAUTION: generateSpecimenCaution,
  SUSPECTED_DIC: generateSuspectedDIC,
  MAJOR_HEMORRHAGE: generateMajorHemorrhage,
};

export function generateCasePayload(scenarioKey: ScenarioKey, urgency: UrgencyLevel = 'ROUTINE'): SimulatedCasePayload {
  const generator = generators[scenarioKey];
  if (!generator) {
    throw new Error(`Unknown scenario: ${scenarioKey}`);
  }
  const payload = generator();
  return { ...payload, urgency };
}

export function pickWeightedScenario(
  weights: Array<{ scenario: ScenarioKey; weight: number }>,
): ScenarioKey {
  const totalWeight = weights.reduce((sum, w) => sum + w.weight, 0);
  let r = Math.random() * totalWeight;
  for (const w of weights) {
    r -= w.weight;
    if (r <= 0) return w.scenario;
  }
  return weights[weights.length - 1].scenario;
}

// TKT-0105: Pick urgency based on weights
export function pickWeightedUrgency(weights: UrgencyWeight[]): UrgencyLevel {
  const totalWeight = weights.reduce((sum, w) => sum + w.weight, 0);
  let r = Math.random() * totalWeight;
  for (const w of weights) {
    r -= w.weight;
    if (r <= 0) return w.urgency;
  }
  return weights[weights.length - 1].urgency;
}

export {
  generateAbnormalScreening,
  generateAnticoagulantQuestion,
  generateSpecimenCaution,
  generateSuspectedDIC,
  generateMajorHemorrhage,
};
