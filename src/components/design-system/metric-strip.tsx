'use client';

/**
 * MetricStrip - Used on Dashboard and Cases
 * Small compact KPI cards with label, value, optional delta/badge
 */

import Link from 'next/link';
import { StatusChip, StatusVariant } from './status-chip';

interface MetricCardProps {
  label: string;
  value: string | number;
  delta?: {
    value: string;
    direction: 'up' | 'down' | 'neutral';
  };
  badge?: {
    label: string;
    variant: StatusVariant;
  };
  tone?: 'default' | 'urgent';
  href?: string;
}

function MetricCard({ label, value, delta, badge, tone = 'default', href }: MetricCardProps) {
  const toneClasses = tone === 'urgent' 
    ? 'bg-rose-50 border-rose-200' 
    : 'bg-white border-slate-200';

  const deltaColor = delta?.direction === 'up' 
    ? 'text-rose-600' 
    : delta?.direction === 'down' 
      ? 'text-emerald-600' 
      : 'text-slate-500';

  const cardContent = (
    <>
      <div className="flex items-start justify-between">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
        {badge && <StatusChip variant={badge.variant} label={badge.label} size="sm" />}
      </div>
      <div className="mt-2 flex items-baseline gap-2">
        <p className={`text-2xl font-semibold ${tone === 'urgent' ? 'text-rose-700' : 'text-slate-900'}`}>
          {value}
        </p>
        {delta && (
          <span className={`text-xs font-medium ${deltaColor}`}>
            {delta.direction === 'up' ? '↑' : delta.direction === 'down' ? '↓' : '→'} {delta.value}
          </span>
        )}
      </div>
    </>
  );

  if (href) {
    return (
      <Link 
        href={href}
        className={`rounded-lg border p-3 block transition hover:shadow-md hover:border-sky-300 ${toneClasses}`}
      >
        {cardContent}
      </Link>
    );
  }

  return (
    <div className={`rounded-lg border p-3 ${toneClasses}`}>
      {cardContent}
    </div>
  );
}

interface MetricStripProps {
  metrics: MetricCardProps[];
  columns?: 3 | 4 | 5 | 6;
}

export function MetricStrip({ metrics, columns = 5 }: MetricStripProps) {
  const gridCols = {
    3: 'grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-4',
    5: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-5',
    6: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-6',
  };

  return (
    <div className={`grid gap-3 ${gridCols[columns]}`}>
      {metrics.map((metric, index) => (
        <MetricCard key={index} {...metric} />
      ))}
    </div>
  );
}

// Pre-configured metric sets for common use cases
export function CaseMetricsStrip({ 
  open, 
  stat, 
  escalated, 
  blocked, 
  missingOutputs 
}: { 
  open: number;
  stat: number;
  escalated: number;
  blocked: number;
  missingOutputs: number;
}) {
  return (
    <MetricStrip 
      metrics={[
        { label: 'Open cases', value: open },
        { label: 'STAT cases', value: stat, tone: stat > 0 ? 'urgent' : 'default' },
        { label: 'Escalated', value: escalated, tone: escalated > 0 ? 'urgent' : 'default' },
        { label: 'Blocked', value: blocked, badge: blocked > 0 ? { label: 'Action needed', variant: 'warning' } : undefined },
        { label: 'Missing outputs', value: missingOutputs },
      ]} 
    />
  );
}
