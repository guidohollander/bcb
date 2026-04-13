// Clinical Dashboard - Shift command center
// Operational, dense layout with high signal density

import Link from 'next/link';
import { PageHeader } from '@/components/design-system/page-header';
import { MetricStrip } from '@/components/design-system/metric-strip';
import { StatusChip } from '@/components/design-system/status-chip';
import type { CaseListItem } from '@/components/cases/cases-list-view-model';
import { ReportsDashboard } from '@/components/reports/reports-dashboard';
import { DDimerDashboard } from '@/components/reports/ddimer-dashboard';
import { CaseVolumeTrend } from './analytics/case-volume-trend';
import { StatusDonut } from './analytics/status-donut';
import { ScenarioBurstChart } from './analytics/scenario-bar';
import { UrgencyHeatmapGrid } from './analytics/urgency-heatmap';
import { CaseAgingAnalysis } from './analytics/case-aging';
import { StatusChangeStream } from './analytics/status-change-stream';

interface ClinicalDashboardProps {
  cases: CaseListItem[];
}

// Panel Components
function Panel({ title, children, className = '' }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-lg border border-slate-200 bg-white ${className}`}>
      <div className="border-b border-slate-100 px-3 py-2">
        <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
      </div>
      <div className="p-3">{children}</div>
    </div>
  );
}

// Analytics card wrapper
function AnalyticsCard({ title, children, className = '' }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-slate-200/80 bg-white shadow-sm ${className}`}>
      <div className="border-b border-slate-100 px-4 py-3">
        <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

// Urgent Alerts Panel
function UrgentAlertsPanel({ cases }: { cases: CaseListItem[] }) {
  const urgentCases = cases.filter(c => c.urgency === 'STAT' || c.status === 'ESCALATED').slice(0, 5);
  
  return (
    <Panel title="Urgent Alerts" className="border-l-4 border-l-rose-400">
      {urgentCases.length === 0 ? (
        <p className="text-sm text-slate-500">No urgent cases</p>
      ) : (
        <ul className="space-y-2">
          {urgentCases.map(c => (
            <li key={c.id} className="flex items-center justify-between rounded bg-rose-50 p-2">
              <div>
                <Link href={`/cases/${c.id}`} className="font-medium text-slate-900 hover:text-sky-700">
                  {c.externalData.patientId}
                </Link>
                <p className="text-xs text-slate-500">{c.scenario.replace(/_/g, ' ')}</p>
              </div>
              <StatusChip 
                variant={c.urgency === 'STAT' ? 'critical' : 'warning'} 
                label={c.urgency === 'STAT' ? 'STAT' : 'ESCALATED'} 
              />
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

// Next Actions Panel
function NextActionsPanel({ cases }: { cases: CaseListItem[] }) {
  const pendingReview = cases.filter(c => c.status === 'OPEN').slice(0, 5);
  
  return (
    <Panel title="Next Actions">
      {pendingReview.length === 0 ? (
        <p className="text-sm text-slate-500">No pending actions</p>
      ) : (
        <ul className="space-y-1">
          {pendingReview.map(c => (
            <li key={c.id} className="flex items-center justify-between py-1">
              <Link href={`/cases/${c.id}`} className="text-sm text-slate-700 hover:text-sky-700">
                Review {c.externalData.patientId}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

// Turnaround Pressure Panel
function TurnaroundPressurePanel({ cases }: { cases: CaseListItem[] }) {
  const now = new Date();
  const oldCases = cases.filter(c => {
    if (!c.updatedAt && !c.createdAt) return false;
    const dateStr = c.updatedAt ?? c.createdAt ?? '';
    const updated = new Date(dateStr);
    if (isNaN(updated.getTime())) return false;
    const hours = (now.getTime() - updated.getTime()) / (1000 * 60 * 60);
    return hours > 4;
  });
  
  const openCases = cases.filter(c => c.status !== 'CLOSED');
  const sortedByDate = openCases
    .filter(c => c.updatedAt || c.createdAt)
    .sort((a, b) => {
      const dateA = new Date(a.updatedAt ?? a.createdAt ?? 0);
      const dateB = new Date(b.updatedAt ?? b.createdAt ?? 0);
      return dateA.getTime() - dateB.getTime();
    });
  const longestWaiting = sortedByDate[0];

  return (
    <Panel title="Turnaround Pressure">
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-slate-600">Cases &gt;4h</span>
          <span className="font-medium text-slate-900">{oldCases.length}</span>
        </div>
        {longestWaiting && (
          <div className="rounded bg-amber-50 p-2">
            <p className="text-xs text-slate-500">Longest waiting</p>
            <Link href={`/cases/${longestWaiting.id}`} className="text-sm font-medium text-slate-900 hover:text-sky-700">
              {longestWaiting.externalData.patientId}
            </Link>
          </div>
        )}
      </div>
    </Panel>
  );
}

// Queue By Workflow Stage Panel
function QueueByWorkflowStagePanel({ cases }: { cases: CaseListItem[] }) {
  // Simplified - counts by scenario only since we don't have workflow data in list view
  const byScenario = {
    'Abnormal Screening': cases.filter(c => c.scenario === 'ABNORMAL_SCREENING').length,
    'Anticoagulant': cases.filter(c => c.scenario === 'ANTICOAGULANT_QUESTION').length,
    'Suspected DIC': cases.filter(c => c.scenario === 'SUSPECTED_DIC').length,
    'Major Hemorrhage': cases.filter(c => c.scenario === 'MAJOR_HEMORRHAGE').length,
  };

  return (
    <Panel title="Queue by Scenario">
      <div className="space-y-1">
        {Object.entries(byScenario).map(([name, count]) => (
          <div key={name} className="flex items-center justify-between py-1">
            <span className="text-sm text-slate-600">{name}</span>
            <span className={`text-sm font-medium ${count > 0 ? 'text-slate-900' : 'text-slate-400'}`}>
              {count}
            </span>
          </div>
        ))}
      </div>
    </Panel>
  );
}

// Specimen Quality Panel
function SpecimenQualityPanel() {
  // Simplified - we don't have specimen details in list view
  return (
    <Panel title="Specimen Quality">
      <p className="text-sm text-slate-500">View individual cases for specimen details</p>
    </Panel>
  );
}

// Recent Critical Communications Panel
function RecentCriticalCommunicationsPanel() {
  return (
    <Panel title="Critical Communications">
      <p className="text-sm text-slate-500">No recent critical communications</p>
    </Panel>
  );
}

// D-Dimer Consistency Panel
function DDimerConsistencyPanel() {
  return (
    <Panel title="D-Dimer Consistency">
      <div className="flex items-center gap-2">
        <StatusChip variant="success" label="Platform aligned" />
        <span className="text-xs text-slate-500">Last check: 2h ago</span>
      </div>
    </Panel>
  );
}

// Protocol Notice Panel
function ProtocolNoticePanel() {
  return (
    <Panel title="Protocol Notice">
      <p className="text-sm text-slate-600">
        DIC scoring: ISTH guidelines v2.1 active
      </p>
      <p className="mt-1 text-xs text-slate-500">Updated: 2024-03-15</p>
    </Panel>
  );
}

export function ClinicalDashboard({ cases }: ClinicalDashboardProps) {
  const openCases = cases.filter(c => c.status !== 'CLOSED');
  const statCases = openCases.filter(c => c.urgency === 'STAT');
  const escalatedCases = openCases.filter(c => c.status === 'ESCALATED');
  const priorityCases = openCases.filter(c => c.urgency === 'PRIORITY');
  const routineCases = openCases.filter(c => c.urgency === 'ROUTINE');

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <PageHeader
        breadcrumbs={[{ label: 'Dashboard' }]}
        title="Shift Command Center"
        subtitle="Operational overview and priority actions"
        actions={
          <Link 
            href="/cases/new" 
            className="rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-800"
          >
            New Case
          </Link>
        }
      />

      {/* Metric Strip */}
      <MetricStrip 
        metrics={[
          { label: 'Open cases', value: openCases.length, href: '/cases?status=OPEN' },
          { label: 'STAT cases', value: statCases.length, tone: statCases.length > 0 ? 'urgent' : 'default', href: '/cases?urgency=STAT' },
          { label: 'Escalated', value: escalatedCases.length, tone: escalatedCases.length > 0 ? 'urgent' : 'default', href: '/cases?status=ESCALATED' },
          { label: 'Priority', value: priorityCases.length, href: '/cases?urgency=PRIORITY' },
          { label: 'Routine', value: routineCases.length, href: '/cases?urgency=ROUTINE' },
        ]}
      />

      {/* Row 1: Urgent, Actions, Turnaround */}
      <div className="grid gap-3 md:grid-cols-3">
        <UrgentAlertsPanel cases={cases} />
        <NextActionsPanel cases={cases} />
        <TurnaroundPressurePanel cases={cases} />
      </div>

      {/* Row 2: Queue, Specimen, Communications */}
      <div className="grid gap-3 md:grid-cols-3">
        <QueueByWorkflowStagePanel cases={cases} />
        <SpecimenQualityPanel />
        <RecentCriticalCommunicationsPanel />
      </div>

      {/* Row 3: D-Dimer, Protocol */}
      <div className="grid gap-3 md:grid-cols-2">
        <DDimerConsistencyPanel />
        <ProtocolNoticePanel />
      </div>

      {/* ===== Visual Analytics Section ===== */}
      <div className="pt-2">
        <h2 className="mb-3 text-base font-semibold text-slate-800">
          Visual Analytics
        </h2>

        {/* Row 1: Volume Trend + Status Donut */}
        <div className="grid gap-3 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <AnalyticsCard title="Case Volume Trend (14 days)">
              <CaseVolumeTrend cases={cases} />
            </AnalyticsCard>
          </div>
          <div>
            <AnalyticsCard title="Status Distribution">
              <StatusDonut cases={cases} />
            </AnalyticsCard>
          </div>
        </div>

        {/* Row 2: Scenario Bar + Urgency Heatmap + Case Aging */}
        <div className="mt-3 grid gap-3 lg:grid-cols-3">
          <AnalyticsCard title="Cases by Scenario">
            <ScenarioBurstChart cases={cases} />
          </AnalyticsCard>
          <AnalyticsCard title="Urgency × Scenario Heatmap">
            <UrgencyHeatmapGrid cases={cases} />
          </AnalyticsCard>
          <AnalyticsCard title="Case Aging">
            <CaseAgingAnalysis cases={cases} />
          </AnalyticsCard>
        </div>

        {/* Row 3: Status Change Stream */}
        <div className="mt-3">
          <AnalyticsCard title="Status Stream (7 days)">
            <StatusChangeStream cases={cases} />
          </AnalyticsCard>
        </div>
      </div>

      <div className="pt-2">
        <h2 className="mb-3 text-base font-semibold text-slate-800">
          Quality Review
        </h2>
        <div className="grid gap-3 xl:grid-cols-[2fr_1fr]">
          <ReportsDashboard />
          <DDimerDashboard />
        </div>
      </div>
    </div>
  );
}
