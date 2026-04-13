'use client';

// CHG-0070: Status Change Stream — stacked bar showing how open/closed/escalated cases evolve over time
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from 'chart.js';
import type { CaseListItem } from '@/components/cases/cases-list-view-model';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

interface Props {
  cases: CaseListItem[];
}

function computeStackedDaily(cases: CaseListItem[]): {
  labels: string[];
  open: number[];
  closed: number[];
  escalated: number[];
} {
  const days = 7;
  const labels: string[] = [];
  const openAccum: number[] = [];
  const closedAccum: number[] = [];
  const escalatedAccum: number[] = [];
  const today = new Date();

  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dayEnd = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);

    labels.push(
      d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }),
    );

    const casesByEnd = cases.filter((c) => {
      const ts = c.createdAt ?? c.updatedAt ?? '';
      if (!ts) return false;
      return new Date(ts) < dayEnd;
    });

    openAccum.push(
      casesByEnd.filter(
        (c) => c.status === 'OPEN' || c.status === 'IN_PROGRESS',
      ).length,
    );
    closedAccum.push(
      casesByEnd.filter((c) => c.status === 'CLOSED').length,
    );
    escalatedAccum.push(
      casesByEnd.filter((c) => c.status === 'ESCALATED').length,
    );
  }

  return {
    labels,
    open: openAccum,
    closed: closedAccum,
    escalated: escalatedAccum,
  };
}

export function StatusChangeStream({ cases }: Props) {
  const { labels, open, closed, escalated } = computeStackedDaily(cases);

  const data = {
    labels,
    datasets: [
      {
        label: 'Open / In Progress',
        data: open,
        backgroundColor: 'rgba(99, 102, 241, 0.8)',
        borderRadius: 2,
        barPercentage: 0.7,
      },
      {
        label: 'Escalated',
        data: escalated,
        backgroundColor: 'rgba(244, 63, 94, 0.85)',
        borderRadius: 2,
        barPercentage: 0.7,
      },
      {
        label: 'Closed',
        data: closed,
        backgroundColor: 'rgba(100, 116, 139, 0.5)',
        borderRadius: 2,
        barPercentage: 0.7,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          usePointStyle: true,
          padding: 12,
          font: { size: 10 },
          boxWidth: 8,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.92)',
        cornerRadius: 8,
        padding: 10,
        bodyFont: { size: 11 },
        mode: 'index' as const,
        intersect: false,
      },
    },
    scales: {
      x: {
        stacked: true,
        grid: { display: false },
        border: { display: false },
        ticks: { font: { size: 9 } },
      },
      y: {
        stacked: true,
        beginAtZero: true,
        ticks: { stepSize: 1, font: { size: 10 } },
        grid: { color: 'rgba(148, 163, 184, 0.1)' },
        border: { display: false },
      },
    },
  };

  return (
    <div className="h-[240px]">
      <Bar data={data} options={options} />
    </div>
  );
}
