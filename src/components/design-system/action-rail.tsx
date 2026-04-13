'use client';

/**
 * ActionRail - Used on case detail and optionally modules
 * Contains the most important immediate actions:
 * - continue workflow
 * - generate standardized output
 * - escalate
 * - export
 * - add note
 * - mark resolved / hold
 */

import Link from 'next/link';

export type ActionType = 
  | 'continue' 
  | 'generate_output' 
  | 'escalate' 
  | 'export' 
  | 'add_note' 
  | 'mark_resolved' 
  | 'hold';

interface ActionItem {
  type: ActionType;
  label: string;
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'danger' | 'success';
}

interface ActionRailProps {
  actions: ActionItem[];
  orientation?: 'horizontal' | 'vertical';
}

const variantStyles = {
  primary: 'bg-slate-900 text-white hover:bg-slate-800',
  secondary: 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
  danger: 'bg-rose-600 text-white hover:bg-rose-700',
  success: 'bg-emerald-600 text-white hover:bg-emerald-700',
};

function ActionButton({ action }: { action: ActionItem }) {
  const className = `
    inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition
    ${variantStyles[action.variant || 'secondary']}
    ${action.disabled ? 'cursor-not-allowed opacity-50' : ''}
  `;

  if (action.href && !action.disabled) {
    return (
      <Link href={action.href} className={className}>
        {action.label}
      </Link>
    );
  }

  return (
    <button
      onClick={action.onClick}
      disabled={action.disabled}
      className={className}
    >
      {action.label}
    </button>
  );
}

export function ActionRail({ actions, orientation = 'horizontal' }: ActionRailProps) {
  const containerClasses = orientation === 'horizontal'
    ? 'flex flex-wrap items-center gap-2'
    : 'flex flex-col gap-2';

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
        Actions
      </p>
      <div className={containerClasses}>
        {actions.map((action, index) => (
          <ActionButton key={`${action.type}-${index}`} action={action} />
        ))}
      </div>
    </div>
  );
}

// Pre-configured action sets for common scenarios
export function CaseDetailActionRail({ 
  caseId, 
  onEscalate, 
  onExport, 
  onAddNote, 
  onMarkResolved,
  hasActiveWorkflow = false,
}: { 
  caseId: string;
  onEscalate: () => void;
  onExport: () => void;
  onAddNote: () => void;
  onMarkResolved: () => void;
  hasActiveWorkflow?: boolean;
}) {
  return (
    <ActionRail
      actions={[
        ...(hasActiveWorkflow ? [{
          type: 'continue' as const,
          label: 'Continue Workflow',
          href: '/workflows',
          variant: 'primary' as const,
        }] : []),
        {
          type: 'generate_output',
          label: 'Generate Output',
          href: `/cases/${caseId}`,
          variant: 'secondary' as const,
        },
        {
          type: 'escalate' as const,
          label: 'Escalate',
          onClick: onEscalate,
          variant: 'danger' as const,
        },
        {
          type: 'export' as const,
          label: 'Export',
          onClick: onExport,
          variant: 'secondary' as const,
        },
        {
          type: 'add_note' as const,
          label: 'Add Note',
          onClick: onAddNote,
          variant: 'secondary' as const,
        },
        {
          type: 'mark_resolved' as const,
          label: 'Mark Resolved',
          onClick: onMarkResolved,
          variant: 'success' as const,
        },
      ]}
    />
  );
}
