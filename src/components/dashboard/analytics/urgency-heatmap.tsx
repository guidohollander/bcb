'use client';

// CHG-0070: Urgency Heatmap Grid — scenario Ã— urgency visual matrix
import type { CaseListItem } from '@/components/cases/cases-list-view-model';

interface Props {
  cases: CaseListItem[];
}

const URGENCY = ['ROUTINE', 'PRIORITY', 'STAT'] as const;

const SCENARIOS = [
  { key: 'ABNORMAL_SCREENING', label: 'Screening', short: 'SCR' },
  { key: 'ANTICOAGULANT_QUESTION', label: 'Anticoagulant', short: 'AC' },
  { key: 'SUSPECTED_DIC', label: 'DIC', short: 'DIC' },
  { key: 'MAJOR_HEMORRHAGE', label: 'Hemorrhage', short: 'HEM' },
] as const;

function intensityColor(value: number, max: number): string {
  if (value === 0) return 'rgba(148, 163, 184, 0.06)';
  const ratio = Math.min(value / max, 1);
  const r = Math.round(59 + ratio * (244 - 59));
  const g = Math.round(130 + ratio * (63 - 130));
  const b = Math.round(246 + ratio * (94 - 246));
  return `rgba(${r}, ${g}, ${b}, ${0.15 + ratio * 0.75})`;
}

function textColor(value: number, max: number): string {
  const ratio = value / max;
  return ratio > 0.5 ? '#fff' : 'rgb(51, 65, 85)';
}

export function UrgencyHeatmapGrid({ cases }: Props) {
  const countRows = SCENARIOS.map((sc) =>
    URGENCY.map((urg) =>
      cases.filter(
        (c) => c.scenario === sc.key && c.urgency === urg,
      ).length,
    ),
  );

  const maxCount = Math.max(...countRows.flat(), 0);

  return (
    <div className="space-y-1">
      {/* Header row */}
      <div className="grid grid-cols-[80px_repeat(3,1fr)] gap-0.5">
        <div />
        {URGENCY.map((u) => (
          <div
            key={u}
            className="rounded-t-md py-1 text-center text-[9px] font-semibold uppercase tracking-wider text-slate-500"
          >
            {u}
          </div>
        ))}
      </div>

      {/* Data rows */}
      {SCENARIOS.map((sc, ri) => (
        <div key={sc.key} className="grid grid-cols-[80px_repeat(3,1fr)] gap-0.5">
          <div className="flex items-center justify-end pr-2">
            <span className="text-[10px] font-medium text-slate-600">
              {sc.short}
            </span>
          </div>
          {URGENCY.map((urg, ci) => {
            const count = countRows[ri][ci];
            return (
              <button
                key={urg}
                type="button"
                title={`${sc.label} / ${urg}: ${count} cases`}
                className="flex h-10 items-center justify-center rounded-md text-xs font-bold transition hover:opacity-80 focus-visible:ring-2 focus-visible:ring-sky-500"
                style={{
                  backgroundColor: intensityColor(count, maxCount),
                  color: textColor(count, maxCount),
                }}
                // eslint-disable-next-line react/button-has-type
              >
                {count}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
