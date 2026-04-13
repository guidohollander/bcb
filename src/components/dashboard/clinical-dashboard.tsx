'use client';

// Clinical Dashboard - Shift command center
// Operational, dense layout with high signal density
// Updated for workflow-state queues (TKT-0078)

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/design-system/page-header';
import { MetricStrip } from '@/components/design-system/metric-strip';
import { StatusChip } from '@/components/design-system/status-chip';
import { WorkflowStepChip } from '@/components/design-system/status-chip';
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
                <p className="text-xs text-slate-500">{c.scenario?.replace(/_/g, ' ') ?? 'Unknown'}</p>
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

// Workflow State Queues Panel - TKT-0078
function WorkflowStateQueuesPanel() {
  const { data: queueData, isLoading, error } = useQuery({
    queryKey: ['workflow-queues'],
    queryFn: async () => {
      const response = await fetch('/api/workflows/queues');
      if (!response.ok) throw new Error('Failed to fetch workflow queues');
      return response.json();
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  if (isLoading) {
    return (
      <Panel title="Workflow Queues">
        <div className="animate-pulse space-y-2">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="flex justify-between">
              <div className="h-4 w-24 bg-slate-200 rounded"></div>
              <div className="h-4 w-8 bg-slate-200 rounded"></div>
            </div>
          ))}
        </div>
      </Panel>
    );
  }

  if (error) {
    return (
      <Panel title="Workflow Queues">
        <p className="text-sm text-red-600">Failed to load workflow queues</p>
      </Panel>
    );
  }

  const queues = queueData?.data || [];
  
  return (
    <Panel title="Today's Work - Workflow Queues">
      <div className="space-y-3">
        {queues.map((queue: any) => (
          <div key={queue.queue} className="border-b border-slate-100 pb-2 last:border-b-0">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-slate-800 capitalize">
                {queue.queue?.replace(/_/g, ' ') ?? 'Unknown'}
              </span>
              <span className={`text-sm font-bold ${
                queue.count > 0 ? 'text-slate-900' : 'text-slate-400'
              }`}>
                {queue.count}
              </span>
            </div>
            
            {queue.cases.length > 0 && (
              <div className="space-y-1">
                {queue.cases.slice(0, 3).map((caseItem: any) => (
                  <div key={caseItem.id} className="flex items-center justify-between text-xs">
                    <Link 
                      href={`/cases/${caseItem.id}`}
                      className="flex items-center gap-2 text-slate-700 hover:text-sky-700"
                    >
                      <span>{caseItem.patientId}</span>
                      <StatusChip 
                        variant={caseItem.urgency === 'STAT' ? 'critical' : 
                                caseItem.urgency === 'PRIORITY' ? 'warning' : 'neutral'} 
                        label={caseItem.urgency} 
                        showDot={false}
                        size="sm"
                      />
                    </Link>
                    <div className="flex items-center gap-1">
                      {caseItem.workflowState?.specimen_integrity?.state === 'active' && (
                        <WorkflowStepChip state="active" />
                      )}
                      {caseItem.workflowState?.screening?.state === 'blocked' && (
                        <WorkflowStepChip state="blocked" />
                      )}
                    </div>
                  </div>
                ))}
                {queue.cases.length > 3 && (
                  <div className="text-xs text-slate-500 italic">
                    +{queue.cases.length - 3} more cases
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </Panel>
  );
}

// Placeholder panels removed (TKT-0077) - SpecimenQualityPanel, RecentCriticalCommunicationsPanel, 
// DDimerConsistencyPanel, and ProtocolNoticePanel were not providing operational value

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

      {/* Row 2: Workflow State Queues - TKT-0078 */}
      <div className="grid gap-3 md:grid-cols-1">
        <WorkflowStateQueuesPanel />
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
