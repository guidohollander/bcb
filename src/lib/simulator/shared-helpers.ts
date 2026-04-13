// CHG-0071 / TKT-0085: Shared helpers for all scenario generators

import type { ScenarioKey, SimulatedCasePayload } from './types';

export function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function randFloat(min: number, max: number, decimals = 1): number {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
}

export function weightedPick<T>(values: readonly T[], weights: readonly number[]): T {
  const sum = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * sum;
  for (let i = 0; i < values.length; i += 1) {
    r -= weights[i];
    if (r <= 0) return values[i];
  }
  return values[values.length - 1];
}

export const REF = {
  PT: { lower: 0.9, upper: 1.2, unit: 'ratio' },
  APTT: { lower: 25, upper: 35, unit: 'seconds' },
  FIB: { lower: 2.0, upper: 4.0, unit: 'g/L' },
  PLT: { lower: 150, upper: 400, unit: 'x10^9/L' },
  DD: { lower: 0, upper: 0.5, unit: 'FEU' },
} as const;

export const PROVIDERS = [
  'Dr S. Patel', 'Dr M. Johnson', 'Dr L. Chen', 'Dr A. Singh',
  'Dr K. O\'Brien', 'Dr R. Williams', 'Dr C. Brown', 'Dr J. Müller',
] as const;

export const LIS_SOURCES = [
  'MediLab Pro LIS', 'Cerner PathNet', 'Epic Beaker', 'Sunquest CoagTrack',
] as const;

export const ED_LOCATIONS = [
  'Emergency Department', 'Resus Bay 3',
] as const;

export const ICU_LOCATIONS = [
  'ICU Bed 5', 'HDU Bed 2', 'ICU Bed 8',
] as const;

export const THEATRE_LOCATIONS = [
  'Operating Theatre 4', 'Operating Theatre 2',
] as const;

const SCENARIO_PREFIXES: Record<ScenarioKey, string> = {
  ABNORMAL_SCREENING: 'SIM-SCR',
  ANTICOAGULANT_QUESTION: 'SIM-AC',
  SPECIMEN_CAUTION: 'SIM-SPEC',
  SUSPECTED_DIC: 'SIM-DIC',
  MAJOR_HEMORRHAGE: 'SIM-HEM',
};

export function genPatientId(scenario: ScenarioKey): string {
  return `${SCENARIO_PREFIXES[scenario]}-${randInt(10000, 99999)}`;
}

export function genEncounterId(scenario: ScenarioKey): string {
  return `${SCENARIO_PREFIXES[scenario]}-${Date.now().toString(36)}-${randInt(100, 999)}`;
}

const SPECIMEN_SOURCES = ['PERIPHERAL', 'CENTRAL_LINE', 'ARTERIAL', 'UNKNOWN'] as const;
const ASSAY_PLATFORMS = ['SYSMEX', 'STAGO', 'IL', 'BECKMAN', 'OTHER', 'UNKNOWN'] as const;
const SOURCE_CONFIDENCES = ['HIGH', 'MEDIUM', 'LOW', 'UNKNOWN'] as const;

export function baseSpecimen(overrides: Partial<{
  lineDraw: boolean;
  hemolysis: boolean;
  clotsObserved: boolean;
  highHematocritFlag: boolean;
  fillPercentage: number;
  transportMinutes: number;
  specimenSource: string;
  exactHematocrit: number;
  processingDelayMinutes: number;
  assayPlatform: string;
  medicationHistorySourceConfidence: string;
}> = {}): Record<string, unknown> {
  const useLineDraw = overrides.lineDraw ?? false;
  const hematocrit = overrides.exactHematocrit ?? randFloat(35, 50);

  return {
    collectionTime: new Date(),
    tubeType: 'citrate',
    fillPercentage: overrides.fillPercentage ?? randFloat(92, 100),
    lineDraw: useLineDraw,
    hemolysis: overrides.hemolysis ?? false,
    clotsObserved: overrides.clotsObserved ?? false,
    highHematocritFlag: overrides.highHematocritFlag ?? (hematocrit > 55),
    transportMinutes: overrides.transportMinutes ?? randInt(10, 35),
    // TKT-0082: Enhanced provenance fields
    specimenSource: overrides.specimenSource ?? (useLineDraw ? pick(['CENTRAL_LINE', 'ARTERIAL']) : 'PERIPHERAL'),
    exactHematocrit: hematocrit,
    processingDelayMinutes: overrides.processingDelayMinutes ?? randInt(0, 45),
    assayPlatform: overrides.assayPlatform ?? pick(ASSAY_PLATFORMS),
    medicationHistorySourceConfidence: overrides.medicationHistorySourceConfidence ?? pick(SOURCE_CONFIDENCES),
  };
}
