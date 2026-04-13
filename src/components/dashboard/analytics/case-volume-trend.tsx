'use client';

// CHG-0070: Case Volume Trend — gradient area chart showing volume by day
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import type { CaseListItem } from '@/components/cases/cases-list-view-model';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

interface Props {
  cases: CaseListItem[];
}

function computeDailyCounts(cases: CaseListItem[]): {
  labels: string[];
  totals: number[];
  openTotals: number[];
} {
  const days = 14;
  const labels: string[] = [];
  const totals: number[] = [];
  const openTotals: number[] = [];
  const today = new Date();

  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const dayEnd = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);

    labels.push(
      d.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      }),
    );

    const dayCases = cases.filter((c) => {
      const ts = c.createdAt ?? c.updatedAt ?? '';
      if (!ts) return false;
      const dt = new Date(ts);
      return dt >= dayStart && dt < dayEnd;
    });

    totals.push(dayCases.length);
    openTotals.push(dayCases.filter((c) => c.status !== 'CLOSED').length);
  }

  return { labels, totals, openTotals };
}

export function CaseVolumeTrend({ cases }: Props) {
  const { labels, totals, openTotals } = computeDailyCounts(cases);

  const data = {
    labels,
    datasets: [
      {
        label: 'All cases',
        data: totals,
        borderColor: 'rgba(99, 102, 241, 1)',
        backgroundColor: (ctx: { chart: { ctx: CanvasRenderingContext2D; height: number } }) => {
          const g = ctx.chart.ctx.createLinearGradient(0, 0, 0, ctx.chart.height);
          g.addColorStop(0, 'rgba(99, 102, 241, 0.25)');
          g.addColorStop(1, 'rgba(99, 102, 241, 0.02)');
          return g;
        },
        tension: 0.45,
        fill: true,
        pointRadius: 2,
        pointHoverRadius: 6,
        pointBackgroundColor: 'rgba(99, 102, 241, 1)',
        borderWidth: 2,
      },
      {
        label: 'Open cases',
        data: openTotals,
        borderColor: 'rgba(244, 63, 94, 0.85)',
        backgroundColor: 'transparent',
        borderDash: [6, 4],
        tension: 0.45,
        pointRadius: 1.5,
        pointHoverRadius: 5,
        pointBackgroundColor: 'rgba(244, 63, 94, 1)',
        borderWidth: 1.5,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index' as const, intersect: false },
    plugins: {
      legend: {
        position: 'top' as const,
        labels: { usePointStyle: true, padding: 16, font: { size: 11 } },
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.92)',
        titleFont: { size: 12, weight: 'bold' as const },
        bodyFont: { size: 11 },
        cornerRadius: 8,
        padding: 10,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { stepSize: 1, font: { size: 10 } },
        grid: { color: 'rgba(148, 163, 184, 0.12)' },
        border: { display: false },
      },
      x: {
        ticks: { font: { size: 9 }, maxRotation: 45 },
        grid: { display: false },
        border: { display: false },
      },
    },
  };

  return (
    <div className="h-[260px]">
      <Line data={data} options={options} />
    </div>
  );
}
