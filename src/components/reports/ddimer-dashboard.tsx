'use client';

// CHG-0069: Enhanced with D-dimer distribution chart
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CardSkeleton, ChartSkeleton, Skeleton } from '@/components/design-system/skeleton';

function fetchDdimerReport(): Promise<{ units: { FEU: number; DDU: number }; mismatches: Array<{ caseId: string; patientId: string; resultUnit: string }> } | null> {
  // Use relative URL to avoid CORS issues between localhost and 127.0.0.1
  return fetch('/api/reports/ddimer', { cache: 'no-store' })
    .then((response) => {
      if (!response.ok) {
        return null;
      }
      return response.json() as Promise<{ data?: { units: { FEU: number; DDU: number }; mismatches: Array<{ caseId: string; patientId: string; resultUnit: string }> } }>;
    })
    .then((payload) => payload?.data ?? null)
    .catch(() => null);
}
export function DDimerDashboard() {
  const [report, setReport] = useState<{ units: { FEU: number; DDU: number }; mismatches: Array<{ caseId: string; patientId: string; resultUnit: string }> } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    fetchDdimerReport().then((data) => {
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
        <Skeleton className="mb-4 h-5 w-48" />
        <ChartSkeleton showLegend={false} />
      </section>
    );
  }

  if (!report) {
    return null;
  }
  const total = report.units.FEU + report.units.DDU;
  const feuWidth = total > 0 ? Math.max(8, Math.round((report.units.FEU / total) * 100)) : 0;
  const dduWidth = total > 0 ? Math.max(8, Math.round((report.units.DDU / total) * 100)) : 0;

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
      <h2 className="text-base font-semibold text-slate-950">D-dimer unit consistency</h2>
      <div className="mt-3 space-y-3">
        <div>
          <div className="mb-1 flex items-center justify-between text-xs text-slate-600">
            <span>FEU</span>
            <span>{report.units.FEU}</span>
          </div>
          <div className="h-2 rounded-full bg-slate-200">
            <div className="h-2 rounded-full bg-sky-500" style={{ width: `${feuWidth}%` }} />
          </div>
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between text-xs text-slate-600">
            <span>DDU</span>
            <span>{report.units.DDU}</span>
          </div>
          <div className="h-2 rounded-full bg-slate-200">
            <div className="h-2 rounded-full bg-emerald-500" style={{ width: `${dduWidth}%` }} />
          </div>
        </div>
      </div>
      <div className="mt-3 grid gap-2 md:grid-cols-2">
        <div className="rounded-md bg-slate-50 p-2.5 text-sm text-slate-700">
          <p className="font-medium text-slate-900">FEU</p>
          <p className="mt-1">{report.units.FEU}</p>
        </div>
        <div className="rounded-md bg-slate-50 p-2.5 text-sm text-slate-700">
          <p className="font-medium text-slate-900">DDU</p>
          <p className="mt-1">{report.units.DDU}</p>
        </div>
      </div>
      <div className="mt-2 space-y-1.5">
        {report.mismatches.map((item) => (
          <Link key={item.caseId} href={`/cases/${item.caseId}`} className="block rounded-md bg-amber-50 p-2.5 text-xs text-amber-900 hover:bg-amber-100">
            {item.patientId} · {item.resultUnit}
          </Link>
        ))}
      </div>
    </section>
  );
}
