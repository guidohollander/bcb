'use client';

// CHG-0070: Status Donut — center-metric donut showing case status distribution
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import type { CaseListItem } from '@/components/cases/cases-list-view-model';

ChartJS.register(ArcElement, Tooltip, Legend);

interface Props {
  cases: CaseListItem[];
}

const STATUS_COLORS = {
  OPEN: { bg: 'rgba(99, 102, 241, 0.85)', border: 'rgb(99, 102, 241)' },
  IN_PROGRESS: { bg: 'rgba(245, 158, 11, 0.85)', border: 'rgb(245, 158, 11)' },
  ESCALATED: { bg: 'rgba(239, 68, 68, 0.85)', border: 'rgb(239, 68, 68)' },
  CLOSED: { bg: 'rgba(100, 116, 139, 0.55)', border: 'rgb(100, 116, 139)' },
};

export function StatusDonut({ cases }: Props) {
  const counts = {
    OPEN: cases.filter((c) => c.status === 'OPEN').length,
    IN_PROGRESS: cases.filter((c) => c.status === 'IN_PROGRESS').length,
    ESCALATED: cases.filter((c) => c.status === 'ESCALATED').length,
    CLOSED: cases.filter((c) => c.status === 'CLOSED').length,
  };

  const statusLabels: (keyof typeof STATUS_COLORS)[] = [
    'OPEN',
    'IN_PROGRESS',
    'ESCALATED',
    'CLOSED',
  ];

  const data = {
    labels: statusLabels.map((s) => s.replace(/_/g, ' ')),
    datasets: [
      {
        data: statusLabels.map((s) => counts[s]),
        backgroundColor: statusLabels.map((s) => STATUS_COLORS[s].bg),
        borderColor: statusLabels.map((s) => STATUS_COLORS[s].border),
        borderWidth: 2,
        hoverOffset: 8,
        spacing: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '64%',
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          usePointStyle: true,
          padding: 12,
          font: { size: 10 },
          boxWidth: 8,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.92)',
        bodyFont: { size: 11 },
        cornerRadius: 8,
        padding: 10,
        callbacks: {
          /* eslint-disable @typescript-eslint/no-explicit-any */
          label: (ctx: any) => {
            /* eslint-enable @typescript-eslint/no-explicit-any */
            const pct =
              cases.length > 0
                ? ((ctx.raw / cases.length) * 100).toFixed(0)
                : 0;
            return ` ${ctx.label}: ${ctx.raw} (${pct}%)`;
          },
        },
      },
    },
  };

  return (
    <div className="relative h-[260px]">
      <Doughnut data={data} options={options} />
      {/* Center overlay */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <p className="text-3xl font-bold text-slate-800">{cases.length}</p>
        <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
          Total Cases
        </p>
      </div>
    </div>
  );
}
