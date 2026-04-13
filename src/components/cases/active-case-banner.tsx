'use client';

// CHG-0074: Compact app-wide active case header with workflow controls

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { CaseContextBannerFromCase } from '@/components/design-system/case-context-banner';
import { WorkflowProgressStrip } from '@/components/design-system/workflow-progress-strip';
import { useActiveCase } from '@/components/providers/active-case-provider';
import type { Case } from '@/domains/cases';
import { activeCaseRefreshEvent } from '@/lib/active-case';
import { getNextRelevantWorkflow, getWorkflowStepStateMap, workflowStepMeta } from '@/lib/workflow-navigation';
import { getCaseDisplayName } from '@/components/cases/cases-list-view-model';

function formatEnumLabel(value?: string | null) {
  if (!value) {
    return 'Not recorded';
  }

  return value
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function formatAssayValue(
  assay?: {
    unit?: string | null;
    value?: number | null;
  } | null,
) {
  if (typeof assay?.value !== 'number') {
    return 'Not available';
  }

  return `${assay.value} ${assay.unit ?? ''}`.trim();
}

function SummaryCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-full border border-sky-100 bg-white/90 px-2.5 py-1 text-xs text-slate-700">
      <span className="font-semibold text-sky-800">{label}:</span> {value}
    </div>
  );
}

async function fetchActiveCase(caseId: string): Promise<Case | null> {
  const response = await fetch(`/api/cases/${caseId}`, { cache: 'no-store' });
  if (!response.ok) {
    return null;
  }

  const body = (await response.json()) as { data?: Case };
  return body.data ?? null;
}

export function ActiveCaseBanner() {
  const pathname = usePathname();
  const router = useRouter();
  const { activeCaseId, isHydrated } = useActiveCase();
  const [record, setRecord] = useState<Case | null>(null);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (!activeCaseId) {
      setRecord(null);
      return undefined;
    }

    let cancelled = false;

    const load = async () => {
      const nextRecord = await fetchActiveCase(activeCaseId);
      if (!cancelled) {
        setRecord(nextRecord);
      }
    };

    load().catch(() => {
      if (!cancelled) {
        setRecord(null);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [activeCaseId]);

  useEffect(() => {
    if (!activeCaseId) {
      return undefined;
    }

    const handleRefresh = (event: Event) => {
      const customEvent = event as CustomEvent<{ caseId?: string }>;
      if (customEvent.detail?.caseId !== activeCaseId) {
        return;
      }

      fetchActiveCase(activeCaseId)
        .then((nextRecord) => {
          setRecord(nextRecord);
        })
        .catch(() => {
          setRecord(null);
        });
    };

    window.addEventListener(activeCaseRefreshEvent, handleRefresh);
    return () => {
      window.removeEventListener(activeCaseRefreshEvent, handleRefresh);
    };
  }, [activeCaseId]);

  if (!isHydrated || !activeCaseId) {
    return null;
  }

  const nextWorkflow = record ? getNextRelevantWorkflow(record) : null;
  const isCaseOverview = record?.id ? pathname === `/cases/${record.id}` : false;

  const handleCloseCase = async () => {
    if (!record?.id || record.status === 'CLOSED' || isClosing) {
      return;
    }

    setIsClosing(true);
    try {
      const response = await fetch(`/api/cases/${record.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'CLOSED' }),
      });

      if (!response.ok) {
        return;
      }

      const payload = (await response.json()) as { data?: Case };
      if (payload.data) {
        setRecord(payload.data);
      }
    } finally {
      setIsClosing(false);
    }
  };

  return (
    <div className="border-b border-sky-200 bg-sky-50/80">
      <div className="mx-auto max-w-7xl px-4 py-2.5 sm:px-6 lg:px-8">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-sky-800">Active case context</p>
              <p className="text-sm text-sky-900">{record ? getCaseDisplayName(record) : 'Active case'}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {record?.status !== 'CLOSED' ? (
                <button
                  type="button"
                  onClick={handleCloseCase}
                  disabled={isClosing}
                  className="rounded-md border border-emerald-300 bg-white px-3 py-1.5 text-sm font-medium text-emerald-700 hover:bg-emerald-50 disabled:opacity-60"
                >
                  {isClosing ? 'Closing…' : 'Close case'}
                </button>
              ) : null}
            </div>
          </div>

          {record ? (
            <div className="space-y-2">
              <CaseContextBannerFromCase caseData={record} compact />

              <div className="flex flex-wrap gap-1.5">
                <SummaryCell label="Next" value={nextWorkflow?.label ?? 'Complete'} />
                <SummaryCell
                  label="Specimen"
                  value={formatEnumLabel(record.workflows?.specimenIntegrity?.decision)}
                />
                <SummaryCell
                  label="Anticoagulant"
                  value={formatEnumLabel(record.externalData?.anticoagulant?.type)}
                />
                <SummaryCell
                  label="Screening pattern"
                  value={formatEnumLabel(record.workflows?.screening?.pattern)}
                />
                <SummaryCell
                  label="Location"
                  value={record.externalData?.clinicalContext?.location || 'Not recorded'}
                />
                <SummaryCell label="PT/INR" value={formatAssayValue(record.externalData?.assays?.ptInr)} />
                <SummaryCell label="aPTT" value={formatAssayValue(record.externalData?.assays?.aptt)} />
                <SummaryCell label="Fibrinogen" value={formatAssayValue(record.externalData?.assays?.fibrinogen)} />
                <SummaryCell label="Platelets" value={formatAssayValue(record.externalData?.assays?.plateletCount)} />
                <SummaryCell label="D-Dimer" value={formatAssayValue(record.externalData?.assays?.dDimer)} />
              </div>

              <WorkflowProgressStrip
                steps={getWorkflowStepStateMap(record)}
                leadingStep={{
                  step: 'case_overview',
                  label: 'Case',
                  state: isCaseOverview ? 'active' : 'completed',
                }}
                activeStep={isCaseOverview ? 'case_overview' : undefined}
                preferredStep={nextWorkflow?.id}
                onStepClick={(step) => {
                  if (step === 'case_overview') {
                    if (record.id) {
                      router.push(`/cases/${record.id}`);
                    }
                    return;
                  }

                  const nextRoute = workflowStepMeta[step].href;
                  router.push(record.id ? `${nextRoute}?caseId=${record.id}` : nextRoute);
                }}
              />
            </div>
          ) : (
            <div className="rounded-lg border border-sky-200 bg-white px-3 py-2 text-sm text-slate-700">
              Active case details are temporarily unavailable.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
