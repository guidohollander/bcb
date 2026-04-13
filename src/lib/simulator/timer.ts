// CHG-0071 / TKT-0085: Simulator timer with randomized jitter

import type { SpeedMode, SimulatorState } from './types';

const SPEED_SETTINGS: Record<SpeedMode, { minMs: number; maxMs: number }> = {
  'slow-demo': { minMs: 5 * 60_000, maxMs: 12 * 60_000 },
  normal: { minMs: 2 * 60_000, maxMs: 8 * 60_000 },
  'busy-shift': { minMs: 30_000, maxMs: 120_000 },
  'stress-test': { minMs: 5_000, maxMs: 20_000 },
} as const;

interface TimerCallbacks {
  onTick: () => Promise<void>;
  onStateChange?: (state: SimulatorState) => void;
}

export class SimulatorTimer {
  private timer: NodeJS.Timeout | null = null;
  private state: SimulatorState = 'STOPPED';
  private speed: SpeedMode = 'normal';
  private callbacks: TimerCallbacks;

  constructor(callbacks: TimerCallbacks) {
    this.callbacks = callbacks;
  }

  setState(state: SimulatorState, speed?: SpeedMode): void {
    this.state = state;
    if (speed) this.speed = speed;
    this.callbacks.onStateChange?.(state);
    this.reschedule();
  }

  getState(): SimulatorState {
    return this.state;
  }

  getSpeed(): SpeedMode {
    return this.speed;
  }

  setSpeed(speed: SpeedMode): void {
    this.speed = speed;
    this.reschedule();
  }

  stop(): void {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    this.state = 'STOPPED';
    this.callbacks.onStateChange?.('STOPPED');
  }

  pause(): void {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    this.state = 'PAUSED';
    this.callbacks.onStateChange?.('PAUSED');
  }

  resume(): void {
    if (this.state !== 'PAUSED') return;
    this.state = 'RUNNING';
    this.callbacks.onStateChange?.('RUNNING');
    this.reschedule();
  }

  tickNow(): void {
    if (this.state === 'STOPPED') return;
    void this.callbacks.onTick();
    if (this.state === 'RUNNING') {
      this.reschedule();
    }
  }

  getNextIntervalMs(): number {
    const settings = SPEED_SETTINGS[this.speed];
    return settings.minMs + Math.random() * (settings.maxMs - settings.minMs);
  }

  getNextEstimatedAt(): Date | null {
    if (this.state !== 'RUNNING') return null;
    return new Date(Date.now() + this.getNextIntervalMs());
  }

  private reschedule(): void {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }

    if (this.state !== 'RUNNING') return;

    const delay = this.getNextIntervalMs();
    this.timer = setTimeout(async () => {
      await this.callbacks.onTick();
      this.reschedule();
    }, delay);
  }
}
