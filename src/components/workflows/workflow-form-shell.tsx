'use client';

// CHG-0074: Shared case-aware shell for workflow forms

import type { ReactNode } from 'react';
import Link from 'next/link';
import { PageHeader } from '@/components/design-system/page-header';
import { CaseSelector } from '@/components/cases/case-selector';
import type { Case } from '@/domains/cases';
import { getWorkflowStepStateMap, type WorkflowRouteStep } from '@/lib/workflow-navigation';

type WorkflowFormShellProps = {
  actionLabel: string;
  caseData?: Case | null;
  caseId: string;
  casePickerLabel?: string;
  casePickerRecommendedLabel?: string;
  casePickerRecommendedScenarios?: string[];
  children: ReactNode;
  description: string;
  error?: string | null;
  helpHref: string;
  onAction: () => void;
  onCaseChange: (caseId: string) => void;
  actionDisabled?: boolean;
  primaryTone?: 'sky' | 'rose';
  result?: ReactNode;
  secondaryContent?: ReactNode;
  step: WorkflowRouteStep;
  title: string;
};

function ToneButton({
  disabled = false,
  label,
  onClick,
  tone = 'sky',
}: {
  disabled?: boolean;
  label: string;
  onClick: () => void;
  tone?: 'sky' | 'rose';
}) {
  const toneClass = tone === 'rose'
    ? 'bg-rose-700 hover:bg-rose-800'
    : 'bg-sky-700 hover:bg-sky-800';

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`rounded-xl px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60 ${toneClass}`}
    >
      {label}
    </button>
  );
}

export function WorkflowFormShell({
  actionLabel,
  caseData,
  caseId,
  casePickerLabel = 'Case',
  casePickerRecommendedLabel,
  casePickerRecommendedScenarios,
  children,
  description,
  error,
  helpHref,
  onAction,
  onCaseChange,
  actionDisabled = false,
  primaryTone = 'sky',
  result,
  secondaryContent,
  step,
  title,
}: WorkflowFormShellProps) {
  const stepMap = getWorkflowStepStateMap(caseData ?? undefined, step);
  const currentStep = stepMap[step];
  const activeCaseId = caseData?.id ?? caseId;

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[
          { label: 'Workflows', href: '/workflows' },
          { label: title },
        ]}
        title={(
          <span className="inline-flex items-center gap-2">
            <span>{title}</span>
            <Link
              href={helpHref}
              aria-label={`${title} help`}
              className="inline-flex size-6 items-center justify-center rounded-full border border-slate-300 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              ?
            </Link>
          </span>
        )}
        subtitle={description}
      />

      {currentStep.blockedReason ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          {currentStep.blockedReason ? (
            <div className={`rounded-xl border px-4 py-3 text-sm ${
              currentStep.state === 'skipped'
                ? 'border-slate-200 bg-slate-50 text-slate-700'
                : 'border-amber-200 bg-amber-50 text-amber-900'
            }`}>
              {currentStep.state === 'skipped' ? 'Skipped for this case: ' : 'Current workflow note: '}
              {currentStep.blockedReason}
            </div>
          ) : null}
        </section>
      ) : null}

      {!activeCaseId ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-950">Select case</h2>
          <p className="mt-2 text-sm text-slate-600">
            Choose the case you want to process. Once selected, it stays active until another case is opened or selected.
          </p>
          <div className="mt-4 max-w-xl">
            <CaseSelector
              value={caseId}
              onChange={onCaseChange}
              label={casePickerLabel}
              recommendedLabel={casePickerRecommendedLabel}
              recommendedScenarios={casePickerRecommendedScenarios}
            />
          </div>
        </section>
      ) : null}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        {children}
      </section>

      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <ToneButton label={actionLabel} onClick={onAction} tone={primaryTone} disabled={actionDisabled} />
        {error ? <p className="text-sm text-rose-700">{error}</p> : null}
      </section>

      {result}
      {secondaryContent}
    </div>
  );
}
