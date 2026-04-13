// CHG-0071 / TKT-0085: Simulator admin control panel
// CHG-0073: Back-link to admin config added

import Link from 'next/link';
import { SimulatorControlPanel } from './simulator-client';

export const dynamic = 'force-dynamic';

export default function SimulatorPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="mb-1 text-2xl font-bold text-slate-900">Case Simulator</h1>
          <p className="text-sm text-slate-500">
            Controls for the synthetic LIS case feed. Only available in development and demo environments.
          </p>
        </div>
        <Link
          href="/config"
          className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-800"
        >
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          Configuration
        </Link>
      </div>
      <SimulatorControlPanel />
    </div>
  );
}
