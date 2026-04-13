'use client';

// CHG-0071 / TKT-0085 / CHG-0073: Simulator admin panel — interactive controls + live stats

import { useCallback, useEffect, useRef, useState } from 'react';
import type { SpeedMode, ScenarioKey } from '@/lib/simulator/types';
import { SCENARIO_LABELS, DEFAULT_SCENARIO_MIX } from '@/lib/simulator/types';

type SimState = 'STOPPED' | 'RUNNING' | 'PAUSED';

interface SimStats {
  state: SimState;
  speedMode: SpeedMode;
  totalInjectedToday: number;
  injectionsByScenario: Record<ScenarioKey, number>;
  lastInjectedAt: string | null;
  nextEstimatedAt: string | null;
  startedAt: string | null;
}

const SPEED_META: { mode: SpeedMode; label: string; desc: string; emoji: string }[] = [
  { mode: 'slow-demo', label: 'Slow Demo', desc: '5–12 min between cases', emoji: '🐢' },
  { mode: 'normal', label: 'Normal', desc: '2–8 min between cases', emoji: '🚶' },
  { mode: 'busy-shift', label: 'Busy Shift', desc: '30–120 s between cases', emoji: '🏃' },
  { mode: 'stress-test', label: 'Stress Test', desc: '5–20 s between cases', emoji: '🔥' },
];

export function SimulatorControlPanel() {
  const [stats, setStats] = useState<SimStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [injectMode, setInjectMode] = useState<'RANDOM' | ScenarioKey>('RANDOM');

  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const refreshStats = useCallback(async () => {
    try {
      const res = await fetch('/api/simulator/status');
      if (!res.ok) throw new Error('Status fetch failed');
      const json = await res.json();
      setStats(json.data);
    } catch {
      // silently ignore — will retry on next poll
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshStats();
    pollRef.current = setInterval(refreshStats, 3000);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [refreshStats]);

  const control = useCallback(
    async (action: string, extra?: Record<string, unknown>) => {
      setError(null);
      setBusy(true);
      try {
        const res = await fetch('/api/simulator/control', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action, ...extra }),
        });
        const json = await res.json();
        if (!json.ok) {
          setError(json.error ?? 'Control action failed');
          return;
        }
        setStats(json.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setBusy(false);
      }
    },
    [],
  );

  const state = stats?.state ?? 'STOPPED';
  const isStopped = state === 'STOPPED';
  const isRunning = state === 'RUNNING';
  const isPaused = state === 'PAUSED';

  const stateCircle =
    isRunning
      ? 'bg-emerald-500'
      : isPaused
        ? 'bg-amber-500'
        : 'bg-slate-400';

  const stateText =
    isRunning
      ? 'text-emerald-600'
      : isPaused
        ? 'text-amber-600'
        : 'text-slate-400';

  return (
    <div className="space-y-6">
      {/* Status bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className={`inline-block h-3 w-3 rounded-full ${stateCircle} ${isRunning ? 'animate-pulse' : ''}`} />
            <span className={`text-lg font-semibold ${stateText}`}>{state}</span>
            {stats?.startedAt && (
              <span className="text-xs text-slate-400">
                since {new Date(stats.startedAt).toLocaleTimeString()}
              </span>
            )}
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold tabular-nums text-slate-800">{stats?.totalInjectedToday ?? 0}</p>
            <p className="text-[11px] text-slate-400">injected today</p>
          </div>
        </div>

        {/* Speed mode pills — always clickable */}
        <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-slate-400">Speed</p>
        <div className="flex flex-wrap gap-2">
          {SPEED_META.map(({ mode, label, desc, emoji }) => {
            const active = stats?.speedMode === mode;
            return (
              <button
                key={mode}
                disabled={busy}
                onClick={() => {
                  if (isStopped) void control('start', { speed: mode });
                  else void control('setSpeed', { speed: mode });
                }}
                className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                  active
                    ? 'border-sky-400 bg-sky-50 text-sky-700 shadow-sm'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                }`}
                title={desc}
              >
                <span>{emoji}</span>
                <span>{label}</span>
                <span className="text-[10px] text-slate-400">({desc.split(' ')[0]})</span>
              </button>
            );
          })}
        </div>

        {/* Play / Pause / Stop */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {isStopped && (
            <button
              disabled={busy}
              onClick={() => void control('start', { speed: stats?.speedMode ?? 'normal' })}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
            >
              ▶ Start
            </button>
          )}
          {isRunning && (
            <>
              <button
                disabled={busy}
                onClick={() => void control('pause')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-600 disabled:opacity-50"
              >
                ⏸ Pause
              </button>
              <button
                disabled={busy}
                onClick={() => void control('stop')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:opacity-50"
              >
                ⏹ Stop
              </button>
              <button
                disabled={busy}
                onClick={() => void control('inject', { injectScenario: injectMode })}
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-700 disabled:opacity-50"
              >
                ⚡ Inject Now
              </button>
            </>
          )}
          {isPaused && (
            <>
              <button
                disabled={busy}
                onClick={() => void control('resume')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
              >
                ▶ Resume
              </button>
              <button
                disabled={busy}
                onClick={() => void control('stop')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:opacity-50"
              >
                ⏹ Stop
              </button>
            </>
          )}

          <div className="ml-2 flex items-center gap-1.5">
            <label className="text-xs text-slate-400">Inject:</label>
            <select
              value={injectMode}
              onChange={(e) => setInjectMode(e.target.value as 'RANDOM' | ScenarioKey)}
              className="rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700"
            >
              <option value="RANDOM">Random</option>
              {(Object.keys(SCENARIO_LABELS) as ScenarioKey[]).map((key) => (
                <option key={key} value={key}>{SCENARIO_LABELS[key]}</option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div className="mt-3 rounded-md bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</div>
        )}
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total" value={stats?.totalInjectedToday.toString() ?? '—'} />
        <StatCard label="Last" value={stats?.lastInjectedAt ? new Date(stats.lastInjectedAt).toLocaleTimeString() : 'Never'} />
        <StatCard label="Next" value={stats?.nextEstimatedAt ? new Date(stats.nextEstimatedAt).toLocaleTimeString() : isRunning ? '…' : '—'} />
        <StatCard label="Speed" value={SPEED_META.find(m => m.mode === stats?.speedMode)?.label ?? '—'} />
      </div>

      {/* Distribution */}
      {stats && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold text-slate-800">Scenario Distribution</h2>
          <div className="space-y-2">
            {DEFAULT_SCENARIO_MIX.map(({ scenario, weight }) => {
              const count = stats.injectionsByScenario[scenario] ?? 0;
              const max = Math.max(...Object.values(stats.injectionsByScenario), 1);
              return <DistBar key={scenario} label={SCENARIO_LABELS[scenario]} count={count} weight={weight} max={max} />;
            })}
          </div>
        </div>
      )}

      {/* Purge */}
      <div className="flex gap-2">
        <button
          disabled={busy}
          onClick={() => void control('resetStats')}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          Reset Stats
        </button>
        <button
          disabled={busy}
          onClick={() => {
            if (confirm('Delete all synthetic cases from the database?')) {
              void control('deleteSynthetic');
            }
          }}
          className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-medium text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
        >
          🗑 Delete Synthetic Cases
        </button>
      </div>

      {loading && !stats && <p className="py-8 text-center text-sm text-slate-400">Loading…</p>}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-xl font-bold text-slate-800">{value}</p>
    </div>
  );
}

function DistBar({ label, count, weight, max }: { label: string; count: number; weight: number; max: number }) {
  const w = max > 0 ? (count / max) * 100 : 0;
  return (
    <div className="flex items-center gap-3">
      <span className="w-44 shrink-0 truncate text-xs font-medium text-slate-700">{label}</span>
      <div className="flex-1">
        <div className="h-3 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-sky-500 transition-all duration-500" style={{ width: `${w}%` }} />
        </div>
      </div>
      <span className="w-6 text-right text-xs font-semibold tabular-nums text-slate-800">{count}</span>
      <span className="w-16 text-right text-[10px] text-slate-400">{weight}%</span>
    </div>
  );
}
