// CHG-0071 / TKT-0085: Simulator type definitions
// TKT-0105: Added urgency weights

export type SimulatorState = 'STOPPED' | 'RUNNING' | 'PAUSED';

export type SpeedMode = 'slow-demo' | 'normal' | 'busy-shift' | 'stress-test';

export type ScenarioKey =
  | 'ABNORMAL_SCREENING'
  | 'ANTICOAGULANT_QUESTION'
  | 'SPECIMEN_CAUTION'
  | 'SUSPECTED_DIC'
  | 'MAJOR_HEMORRHAGE';

export type InjectorChoice = ScenarioKey | 'RANDOM';

// TKT-0105: Urgency types
export type UrgencyLevel = 'ROUTINE' | 'PRIORITY' | 'STAT';

export interface SimulatorConfig {
  speedMode: SpeedMode;
  scenarioMix: ScenarioWeight[];
  urgencyMix: UrgencyWeight[]; // TKT-0105
}

export interface ScenarioWeight {
  scenario: ScenarioKey;
  weight: number;
}

// TKT-0105: Urgency weight interface
export interface UrgencyWeight {
  urgency: UrgencyLevel;
  weight: number;
}

export interface SimulatorStats {
  state: SimulatorState;
  speedMode: SpeedMode;
  totalInjectedToday: number;
  injectionsByScenario: Record<ScenarioKey, number>;
  lastInjectedAt: Date | null;
  nextEstimatedAt: Date | null;
  startedAt: Date | null;
}

export interface SimulatedCasePayload {
  status: string;
  urgency: string;
  suggestedScenario: string;
  externalData: Record<string, unknown>;
  internalComputed?: Record<string, unknown>;
  workflows?: Record<string, unknown>;
  standardizedOutputs?: { comments: string[]; reportNote?: string };
  alerts?: Array<{ type: string; message: string; createdAt: Date }>;
}

export const DEFAULT_SPEED_INTERVALS: Record<SpeedMode, { minSec: number; maxSec: number }> = {
  'slow-demo': { minSec: 300, maxSec: 720 },
  normal: { minSec: 120, maxSec: 480 },
  'busy-shift': { minSec: 30, maxSec: 120 },
  'stress-test': { minSec: 5, maxSec: 20 },
};

export const DEFAULT_SCENARIO_MIX: ScenarioWeight[] = [
  { scenario: 'ABNORMAL_SCREENING', weight: 45 },
  { scenario: 'ANTICOAGULANT_QUESTION', weight: 25 },
  { scenario: 'SPECIMEN_CAUTION', weight: 15 },
  { scenario: 'SUSPECTED_DIC', weight: 10 },
  { scenario: 'MAJOR_HEMORRHAGE', weight: 5 },
];

export const SCENARIO_LABELS: Record<ScenarioKey, string> = {
  ABNORMAL_SCREENING: 'Abnormal Screening',
  ANTICOAGULANT_QUESTION: 'Anticoagulant Question',
  SPECIMEN_CAUTION: 'Specimen Caution',
  SUSPECTED_DIC: 'Suspected DIC',
  MAJOR_HEMORRHAGE: 'Major Hemorrhage',
};

// TKT-0105: Default urgency distribution - 60% ROUTINE, 30% PRIORITY, 10% STAT
export const DEFAULT_URGENCY_MIX: UrgencyWeight[] = [
  { urgency: 'ROUTINE', weight: 60 },
  { urgency: 'PRIORITY', weight: 30 },
  { urgency: 'STAT', weight: 10 },
];

export const URGENCY_LABELS: Record<UrgencyLevel, string> = {
  ROUTINE: 'Routine',
  PRIORITY: 'Priority',
  STAT: 'STAT',
};
