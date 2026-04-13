// CHG-0071 / TKT-0085: Simulator service — state machine + case ingestion

import type { ScenarioKey, InjectorChoice, SimulatorState, SpeedMode, SimulatorStats, ScenarioWeight } from './types';
import type { CreateCaseInput } from '@/lib/services/case-validation';
import { SimulatorTimer } from './timer';
import { generateCasePayload, pickWeightedScenario } from './scenario-factory';

const DEFAULT_MIX: ScenarioWeight[] = [
  { scenario: 'ABNORMAL_SCREENING', weight: 45 },
  { scenario: 'ANTICOAGULANT_QUESTION', weight: 25 },
  { scenario: 'SPECIMEN_CAUTION', weight: 15 },
  { scenario: 'SUSPECTED_DIC', weight: 10 },
  { scenario: 'MAJOR_HEMORRHAGE', weight: 5 },
] as const;

type CreateCaseFn = (input: CreateCaseInput) => Promise<unknown>;

export class SimulatorService {
  private timer: SimulatorTimer;
  private state: SimulatorState = 'STOPPED';
  private speedMode: SpeedMode = 'normal';
  private stats: SimulatorStats = {
    state: 'STOPPED',
    speedMode: 'normal',
    totalInjectedToday: 0,
    injectionsByScenario: {
      ABNORMAL_SCREENING: 0,
      ANTICOAGULANT_QUESTION: 0,
      SPECIMEN_CAUTION: 0,
      SUSPECTED_DIC: 0,
      MAJOR_HEMORRHAGE: 0,
    },
    lastInjectedAt: null,
    nextEstimatedAt: null,
    startedAt: null,
  };
  private mix: ScenarioWeight[] = [...DEFAULT_MIX];
  private createCase: CreateCaseFn;

  constructor(createCase: CreateCaseFn) {
    this.createCase = createCase;
    this.timer = new SimulatorTimer({ onTick: () => this.tick() });
  }

  getStats(): SimulatorStats {
    return {
      ...this.stats,
      state: this.state,
      speedMode: this.speedMode,
      nextEstimatedAt: this.timer.getNextEstimatedAt(),
    };
  }

  start(speed?: SpeedMode): void {
    if (this.state === 'RUNNING') return;
    if (speed) this.speedMode = speed;
    this.state = 'RUNNING';
    this.stats.startedAt = new Date();
    this.timer.setState('RUNNING', this.speedMode);
  }

  stop(): void {
    this.state = 'STOPPED';
    this.timer.stop();
  }

  pause(): void {
    if (this.state !== 'RUNNING') return;
    this.state = 'PAUSED';
    this.timer.pause();
  }

  resume(): void {
    if (this.state !== 'PAUSED') return;
    this.state = 'RUNNING';
    this.timer.resume();
  }

  setSpeed(speed: SpeedMode): void {
    this.speedMode = speed;
    if (this.state === 'RUNNING') {
      this.timer.setSpeed(speed);
    }
  }

  setMix(mix: ScenarioWeight[]): void {
    this.mix = [...mix];
  }

  async injectNow(scenario: InjectorChoice = 'RANDOM'): Promise<boolean> {
    try {
      const key = scenario === 'RANDOM' ? pickWeightedScenario(this.mix) : scenario;
      const payload = generateCasePayload(key);

      await this.createCase(payload as CreateCaseInput);

      this.stats.totalInjectedToday += 1;
      this.stats.lastInjectedAt = new Date();
      this.stats.injectionsByScenario[key] = (this.stats.injectionsByScenario[key] ?? 0) + 1;
      return true;
    } catch (err) {
      console.error('[Simulator] Injection failed:', err);
      return false;
    }
  }

  resetStats(): void {
    this.stats = {
      state: this.state,
      speedMode: this.speedMode,
      totalInjectedToday: 0,
      injectionsByScenario: {
        ABNORMAL_SCREENING: 0,
        ANTICOAGULANT_QUESTION: 0,
        SPECIMEN_CAUTION: 0,
        SUSPECTED_DIC: 0,
        MAJOR_HEMORRHAGE: 0,
      },
      lastInjectedAt: null,
      nextEstimatedAt: this.timer.getNextEstimatedAt(),
      startedAt: this.stats.startedAt,
    };
  }

  private async tick(): Promise<void> {
    const key = pickWeightedScenario(this.mix);
    try {
      const payload = generateCasePayload(key);
      await this.createCase(payload as CreateCaseInput);
      this.stats.totalInjectedToday += 1;
      this.stats.lastInjectedAt = new Date();
      this.stats.injectionsByScenario[key] += 1;
      console.log(`[Simulator] Injected ${key} (total today: ${this.stats.totalInjectedToday})`);
    } catch (err) {
      console.error('[Simulator] Auto-inject failed:', err);
    }
  }
}
