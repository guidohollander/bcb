'use client';

// CHG-0073: App-wide active case banner with clear and switch controls

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CaseContextBanner } from '@/components/design-system/case-context-banner';
import { useActiveCase } from '@/components/providers/active-case-provider';

type ActiveCaseRecord = {
  id: string;
  urgency: 'ROUTINE' | 'PRIORITY' | 'STAT';
  status: 'OPEN' | 'IN_PROGRESS' | 'ESCALATED' | 'CLOSED';
  scenario: string;
  externalData?: {
    patientId?: string;
  };
};

async function fetchActiveCase(caseId: string): Promise<ActiveCaseRecord | null> {
  const response = await fetch(`/api/cases/${caseId}`, { cache: 'no-store' });
  if (!response.ok) {
    return null;
  }

  const body = (await response.json()) as { data?: ActiveCaseRecord };
  return body.data ?? null;
}

export function ActiveCaseBanner() {
  const { activeCaseId, clearActiveCase, isHydrated } = useActiveCase();
  const [record, setRecord] = useState<ActiveCaseRecord | null>(null);

  useEffect(() => {
    if (!activeCaseId) {
      setRecord(null);
      return;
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

  if (!isHydrated || !activeCaseId) {
    return null;
  }

  return (
    <div className="border-b border-sky-200 bg-sky-50/80">
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-sky-800">Active case context</p>
              <p className="text-sm text-sky-900">This case stays in workflow context until you switch or clear it.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href={`/cases/${activeCaseId}`} className="rounded-md border border-sky-300 bg-white px-3 py-1.5 text-sm font-medium text-sky-900 hover:bg-sky-100">
                View case
              </Link>
              <Link href="/workflows" className="rounded-md border border-sky-300 bg-white px-3 py-1.5 text-sm font-medium text-sky-900 hover:bg-sky-100">
                Switch case
              </Link>
              <button
                type="button"
                onClick={clearActiveCase}
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Clear context
              </button>
            </div>
          </div>

          {record ? (
            <CaseContextBanner
              caseId={record.id}
              patientId={record.externalData?.patientId}
              urgency={record.urgency}
              status={record.status}
              scenario={record.scenario}
              compact
            />
          ) : (
            <div className="rounded-lg border border-sky-200 bg-white px-3 py-2 text-sm text-slate-700">
              Active case ID: <span className="font-mono">{activeCaseId}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
