'use client';

// CHG-0074: Extended workflow status semantics for skipped steps
/**
 * StatusChip - Shared across the whole app
 * Allowed semantic variants: neutral, info, warning, blocked, critical, success
 * These meanings must stay constant across every page and module.
 */

export type StatusVariant = 'neutral' | 'info' | 'warning' | 'blocked' | 'critical' | 'success' | 'muted';

const variantStyles: Record<StatusVariant, string> = {
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  info: 'bg-sky-50 text-sky-700 border-sky-200',
  warning: 'bg-amber-50 text-amber-700 border-amber-200',
  blocked: 'bg-slate-200 text-slate-600 border-slate-300',
  critical: 'bg-rose-50 text-rose-700 border-rose-200',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  muted: 'bg-slate-50 text-slate-500 border-slate-200',
};

const variantDot: Record<StatusVariant, string> = {
  neutral: 'bg-slate-400',
  info: 'bg-sky-500',
  warning: 'bg-amber-500',
  blocked: 'bg-slate-400',
  critical: 'bg-rose-500',
  success: 'bg-emerald-500',
  muted: 'bg-slate-300',
};

interface StatusChipProps {
  variant: StatusVariant;
  label: string;
  showDot?: boolean;
  size?: 'sm' | 'md';
}

export function StatusChip({ variant, label, showDot = true, size = 'sm' }: StatusChipProps) {
  const sizeClasses = size === 'sm' 
    ? 'px-2 py-0.5 text-xs' 
    : 'px-2.5 py-1 text-sm';

  return (
    <span 
      className={`inline-flex items-center gap-1.5 rounded-md border font-medium ${variantStyles[variant]} ${sizeClasses}`}
    >
      {showDot && (
        <span className={`size-1.5 rounded-full ${variantDot[variant]}`} />
      )}
      {label}
    </span>
  );
}

// Convenience exports for common clinical statuses
export function UrgencyChip({ urgency }: { urgency: 'ROUTINE' | 'PRIORITY' | 'STAT' }) {
  const map: Record<string, StatusVariant> = {
    ROUTINE: 'neutral',
    PRIORITY: 'warning',
    STAT: 'critical',
  };
  return <StatusChip variant={map[urgency]} label={urgency} />;
}

export function CaseStatusChip({ status }: { status: 'OPEN' | 'IN_PROGRESS' | 'ESCALATED' | 'CLOSED' }) {
  const map: Record<string, StatusVariant> = {
    OPEN: 'info',
    IN_PROGRESS: 'warning',
    ESCALATED: 'critical',
    CLOSED: 'success',
  };
  return <StatusChip variant={map[status]} label={status?.replace('_', ' ') ?? status} />;
}

export function WorkflowStepChip({ 
  state 
}: { 
  state: 'not_started' | 'active' | 'blocked' | 'completed' | 'urgent' | 'skipped' 
}) {
  const map: Record<string, StatusVariant> = {
    not_started: 'neutral',
    active: 'info',
    blocked: 'blocked',
    completed: 'success',
    urgent: 'critical',
    skipped: 'muted',
  };
  const labels: Record<string, string> = {
    not_started: 'Not started',
    active: 'Active',
    blocked: 'Waiting',
    completed: 'Completed',
    urgent: 'Urgent',
    skipped: 'Skipped',
  };
  return <StatusChip variant={map[state]} label={labels[state]} />;
}
