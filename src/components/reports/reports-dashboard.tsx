'use client';

// CHG-0063: Secondary reports section with compact analytical emphasis
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { formatEnumLabel } from '@/components/cases/cases-list-view-model';
import { ErrorState } from '@/components/ui/status-states';
import { CardSkeleton, Skeleton } from '@/components/design-system/skeleton';

type ReportsPayload = {
  specimenRejectionsPareto: {
    totalRejectedCases: number;
    items: Array<{
      reason: string;
      count: number;
      cases: Array<{
        caseId: string;
        patientId: string;
      }>;
      cumulativePercentage: number;
    }>;
  };
  criticalCallRunChart: {
    points: Array<{
      caseId: string;
      patientId: string;
      turnaroundMinutes: number;
      recordedAt: string;
    }>;
    averageMinutes: number;
  };
  skippedRecords?: number;
};

function fetchReports(): Promise<ReportsPayload | null> {
  // Use relative URL to avoid CORS issues between localhost and 127.0.0.1
  return fetch('/api/reports', { cache: 'no-store' })
    .then((response) => {
      if (!response.ok) {
        return null;
      }
      return response.json() as Promise<{ data?: ReportsPayload }>;
    })
    .then((payload) => payload?.data ?? null)
    .catch(() => null);
}

function ParetoSection({ report }: { report: ReportsPayload['specimenRejectionsPareto'] }) {
  return (
    <section className="space-y-2">
      <div>
        <h3 className="text-sm font-semibold text-slate-950">Specimen rejection Pareto</h3>
        <p className="mt-0.5 text-[11px] text-slate-600">Rejected or held cases: {report.totalRejectedCases}</p>
      </div>
      <div className="space-y-1.5">
        {report.items.length > 0 ? (
          report.items.map((item) => (
            <div key={item.reason} className="rounded-md bg-slate-50 p-2.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-medium text-slate-900">{formatEnumLabel(item.reason)}</p>
                <p className="text-sm text-slate-600">{item.count} occurrences · {item.cumulativePercentage}% cumulative</p>
              </div>
              <div className="mt-2 h-2 rounded-full bg-slate-200">
                <div className="h-2 rounded-full bg-sky-600" style={{ width: `${Math.min(100, item.cumulativePercentage)}%` }} />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {item.cases.map((caseItem) => (
                  <Link key={caseItem.caseId} href={`/cases/${caseItem.caseId}`} className="text-xs font-medium text-sky-700 hover:underline">
                    {caseItem.patientId}
                  </Link>
                ))}
              </div>
            </div>
          ))
        ) : (
          <p className="text-sm text-slate-600">No specimen rejection data available yet.</p>
        )}
      </div>
    </section>
  );
}

function RunChartSection({ report }: { report: ReportsPayload['criticalCallRunChart'] }) {
  return (
    <section className="space-y-2">
      <div>
        <h3 className="text-sm font-semibold text-slate-950">Critical call turnaround</h3>
        <p className="mt-0.5 text-[11px] text-slate-600">Average turnaround: {report.averageMinutes} minutes</p>
      </div>
      <div className="space-y-1.5">
        {report.points.length > 0 ? (
          report.points.map((point) => (
            <Link key={`${point.caseId}-${point.recordedAt}`} href={`/cases/${point.caseId}`} className="block rounded-md bg-slate-50 p-2.5 hover:bg-slate-100">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-medium text-slate-900">{point.patientId}</p>
                <p className="text-sm text-slate-600">{point.turnaroundMinutes} minutes</p>
              </div>
              <p className="mt-2 text-xs text-slate-500">{point.recordedAt}</p>
            </Link>
          ))
        ) : (
          <p className="text-sm text-slate-600">No critical call turnaround data available yet.</p>
        )}
      </div>
    </section>
  );
}

export function ReportsDashboard() {
  const [report, setReport] = useState<ReportsPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    fetchReports().then((data) => {
      if (!cancelled) {
        setReport(data);
        setLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
        <div className="mb-4 px-0.5">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="mt-1 h-3 w-64" />
        </div>
        <div className="grid gap-3 xl:grid-cols-2">
          <CardSkeleton rows={4} />
          <CardSkeleton rows={4} />
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
      <div className="mb-2 px-0.5">
        <h2 className="text-base font-semibold text-slate-950">Reports and quality insights</h2>
        <p className="mt-0.5 text-[11px] text-slate-600">Secondary analytics for quality review and trend monitoring.</p>
      </div>

      {report ? (
        <>
          {report.skippedRecords && report.skippedRecords > 0 ? (
            <section className="mb-2 rounded-md border border-amber-200 bg-amber-50 p-2 text-[11px] text-amber-900" data-testid="skipped-records-warning">
              Report normalization skipped {report.skippedRecords} record(s) with invalid structure.
              Check console for validation details.
            </section>
          ) : null}
          <div className="grid gap-3 xl:grid-cols-2">
            <ParetoSection report={report.specimenRejectionsPareto} />
            <RunChartSection report={report.criticalCallRunChart} />
          </div>
        </>
      ) : (
        <ErrorState title="Reports unavailable" message="Unable to load report aggregates at this time." />
      )}
    </section>
  );
}
