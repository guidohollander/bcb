// CHG-0071 / TKT-0085: Simulator module — barrel exports

export { SimulatorService } from './simulator-service';
export { SimulatorTimer } from './timer';
export { generateCasePayload, pickWeightedScenario } from './scenario-factory';
export type {
  SimulatorState,
  SpeedMode,
  ScenarioKey,
  InjectorChoice,
  SimulatorStats,
  ScenarioWeight,
  SimulatedCasePayload,
} from './types';
export {
  DEFAULT_SCENARIO_MIX,
  DEFAULT_SPEED_INTERVALS,
  SCENARIO_LABELS,
} from './types';
export { getOrCreateService } from './singleton';
export { getOrCreatePurge } from './purge';
