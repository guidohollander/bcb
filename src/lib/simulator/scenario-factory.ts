// CHG-0071 / TKT-0085: Scenario generators — factory map for all 5 clinical scenarios

import type { ScenarioKey, SimulatedCasePayload } from './types';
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

export function generateCasePayload(scenarioKey: ScenarioKey): SimulatedCasePayload {
  const generator = generators[scenarioKey];
  if (!generator) {
    throw new Error(`Unknown scenario: ${scenarioKey}`);
  }
  return generator();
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

export {
  generateAbnormalScreening,
  generateAnticoagulantQuestion,
  generateSpecimenCaution,
  generateSuspectedDIC,
  generateMajorHemorrhage,
};
