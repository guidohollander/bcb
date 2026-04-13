'use client';

// CHG-0070: Case Aging Analysis — horizontal bar showing how long cases have been open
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

type Bucket = {
  label: string;
  color: string;
  borderColor: string;
  minH: number;
  maxH: number;
};

const BUCKETS: Bucket[] = [
  {
    label: '<1h',
    color: 'rgba(34, 197, 94, 0.7)',
    borderColor: 'rgb(34, 197, 94)',
    minH: 0,
    maxH: 1,
  },
  {
    label: '1–4h',
    color: 'rgba(59, 130, 246, 0.7)',
    borderColor: 'rgb(59, 130, 246)',
    minH: 1,
    maxH: 4,
  },
  {
    label: '4–8h',
    color: 'rgba(245, 158, 11, 0.7)',
    borderColor: 'rgb(245, 158, 11)',
    minH: 4,
    maxH: 8,
  },
  {
    label: '8–24h',
    color: 'rgba(249, 115, 22, 0.7)',
    borderColor: 'rgb(249, 115, 22)',
    minH: 8,
    maxH: 24,
  },
  {
    label: '24h+',
    color: 'rgba(239, 68, 68, 0.7)',
    borderColor: 'rgb(239, 68, 68)',
    minH: 24,
    maxH: Infinity,
  },
];

export function CaseAgingAnalysis({ cases }: Props) {
  const openCases = cases.filter((c) => c.status !== 'CLOSED');
  const now = Date.now();

  const bucketCounts = BUCKETS.map((bucket) =>
    openCases.filter((c) => {
      const ts = c.createdAt ?? c.updatedAt ?? '';
      if (!ts) return true;
      const dt = new Date(ts).getTime();
      const hoursAgo = (now - dt) / (1000 * 60 * 60);
      return hoursAgo >= bucket.minH && hoursAgo < bucket.maxH;
    }).length,
  );

  const data = {
    labels: BUCKETS.map((b) => b.label),
    datasets: [
      {
        label: 'Open cases by age',
        data: bucketCounts,
        backgroundColor: BUCKETS.map((b) => b.color),
        borderColor: BUCKETS.map((b) => b.borderColor),
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
        barPercentage: 0.6,
      },
    ],
  };

  const options = {
    indexAxis: 'x' as const,
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.92)',
        cornerRadius: 8,
        padding: 10,
        bodyFont: { size: 11 },
        /* eslint-disable @typescript-eslint/no-explicit-any */
        callbacks: {
          title: (items: any[]) => `${items[0]?.label} since creation`,
          label: (ctx: any) => ` ${ctx.raw} case(s)`,
        },
        /* eslint-enable @typescript-eslint/no-explicit-any */
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { stepSize: 1, font: { size: 10 } },
        grid: { color: 'rgba(148, 163, 184, 0.1)' },
        border: { display: false },
      },
      x: {
        ticks: { font: { size: 10 } },
        grid: { display: false },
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
