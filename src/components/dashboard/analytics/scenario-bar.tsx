'use client';

// CHG-0070: Scenario Burst Chart — horizontal bar with gradient fills per scenario
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import type { CaseListItem } from '@/components/cases/cases-list-view-model';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

interface Props {
  cases: CaseListItem[];
}

const SCENARIO_META = [
  { key: 'ABNORMAL_SCREENING', label: 'Screening', color: '88, 142, 255' },
  { key: 'ANTICOAGULANT_QUESTION', label: 'Anticoagulant', color: '251, 191, 36' },
  { key: 'SUSPECTED_DIC', label: 'DIC Scoring', color: '244, 63, 94' },
  { key: 'MAJOR_HEMORRHAGE', label: 'Hemorrhage', color: '239, 68, 68' },
] as const;

export function ScenarioBurstChart({ cases }: Props) {
  const counts = SCENARIO_META.map((s) => cases.filter((c) => c.scenario === s.key).length);

  const data = {
    labels: SCENARIO_META.map((s) => s.label),
    datasets: [
      {
        label: 'Cases',
        data: counts,
        backgroundColor: SCENARIO_META.map((s) => `rgba(${s.color}, 0.7)`),
        borderColor: SCENARIO_META.map((s) => `rgba(${s.color}, 1)`),
        borderWidth: 2,
        borderRadius: 6,
        borderSkipped: false,
        barPercentage: 0.65,
      },
    ],
  };

  const maxVal = Math.max(...counts, 1);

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
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: Math.ceil(maxVal * 1.15),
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
