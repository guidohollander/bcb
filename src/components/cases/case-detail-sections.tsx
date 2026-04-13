// CHG-0061: Traceability header added during drift remediation
import Link from 'next/link';
import type { z } from 'zod';
import type { Case } from '@/domains/cases';
import { ConsultNotePanel } from '@/components/outputs/consult-note-panel';
import { auditEntrySchema } from '@/domains/cases';
import { StandardizedOutputsPanel } from './standardized-outputs-panel';
import { formatCaseDate, formatEnumLabel } from './cases-list-view-model';

type AuditEntry = z.infer<typeof auditEntrySchema>;

type DetailRow = {
  label: string;
  value: string;
};

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-950">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function EmptyState({ message }: { message: string }) {
  return <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">{message}</p>;
}

function KeyValueGrid({ items }: { items: DetailRow[] }) {
  return (
    <dl className="grid gap-4 md:grid-cols-2">
      {items.map((item) => (
        <div key={item.label} className="rounded-xl bg-slate-50 p-4">
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{item.label}</dt>
          <dd className="mt-2 text-sm text-slate-900">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function JsonBlock({ value }: { value: unknown }) {
  return (
    <pre className="overflow-x-auto rounded-xl bg-slate-950 p-4 text-xs leading-6 text-slate-100">
      {JSON.stringify(value, null, 2)}
    </pre>
  );
}

function WorkflowLinks({ caseId, record }: { caseId: string; record: Case }) {
  const workflows = record.workflows || {};
  const workflowLinks = [
    { href: '/workflows/triage', label: 'Specimen Integrity', status: workflows.specimenIntegrity ? 'Completed' : 'Not run' },
    { href: '/workflows/screening', label: 'Screening Interpretation', status: workflows.screening ? 'Completed' : 'Not run' },
    { href: '/workflows/anticoagulant', label: 'Anticoagulant Interference', status: workflows.anticoagulant ? 'Completed' : 'Not run' },
    { href: '/workflows/dic', label: 'DIC Scoring', status: workflows.dic ? 'Completed' : 'Not run' },
    { href: '/workflows/major-hemorrhage', label: 'Major Hemorrhage Support', status: workflows.hemorrhage ? 'Completed' : 'Not run' },
  ];

  return (
    <SectionCard title="Workflow shortcuts">
      <p className="mb-4 text-sm text-slate-600">Case ID: {caseId}</p>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {workflowLinks.map((link) => (
          <article key={link.href} className="rounded-xl border border-slate-200 p-4">
            <p className="text-sm font-semibold text-slate-950">{link.label}</p>
            <p className="mt-1 text-xs text-slate-500">Status: {link.status}</p>
            <div className="mt-3 flex gap-2">
              <Link
                href={link.href}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Open
              </Link>
              <Link
                href={`${link.href}?caseId=${encodeURIComponent(caseId)}`}
                className="rounded-lg bg-sky-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-sky-800"
              >
                Launch with case
              </Link>
            </div>
          </article>
        ))}
        <article className="rounded-xl border border-slate-200 p-4">
          <p className="text-sm font-semibold text-slate-950">Documentation</p>
          <p className="mt-1 text-xs text-slate-500">Cross-linked workflow guidance</p>
          <div className="mt-3">
            <Link href="/docs" className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
              Open docs
            </Link>
          </div>
        </article>
      </div>
    </SectionCard>
  );
}

export function CaseSummarySection({ record }: { record: Case }) {
  return (
    <SectionCard title="Case summary">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-950">{record.externalData.patientId}</h1>
          <p className="mt-2 text-sm text-slate-600">Case ID {record.id ?? 'Unknown'} · MRN {record.externalData.mrn}</p>
          <div className="mt-4 flex flex-wrap gap-2 text-sm">
            <span className="rounded-full bg-sky-100 px-3 py-1 font-medium text-sky-800">
              {formatEnumLabel(record.status)}
            </span>
            <span className="rounded-full bg-amber-100 px-3 py-1 font-medium text-amber-800">
              {formatEnumLabel(record.urgency)}
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-700">
              {formatEnumLabel(record.suggestedScenario)}
            </span>
            {record.archived ? (
              <span className="rounded-full bg-rose-100 px-3 py-1 font-medium text-rose-800">Archived</span>
            ) : null}
          </div>
        </div>

        <KeyValueGrid
          items={[
            { label: 'Created', value: formatCaseDate(record.createdAt) },
            { label: 'Last Updated', value: formatCaseDate(record.updatedAt) },
            { label: 'Ordering Provider', value: record.externalData.orderingProvider ?? 'Not recorded' },
            { label: 'Encounter', value: record.externalData.encounterId ?? 'Not recorded' },
          ]}
        />
      </div>
    </SectionCard>
  );
}

export function ExternalDataSection({ record }: { record: Case }) {
  return (
    <SectionCard title="External data">
      <div className="space-y-6">
        <KeyValueGrid
          items={[
            { label: 'Patient ID', value: record.externalData.patientId },
            { label: 'MRN', value: record.externalData.mrn },
            { label: 'Anticoagulant', value: formatEnumLabel(record.externalData.anticoagulant.type) },
            {
              label: 'Last Dose',
              value: record.externalData.anticoagulant.lastDoseAt ? formatCaseDate(record.externalData.anticoagulant.lastDoseAt) : 'Not recorded',
            },
            { label: 'Source', value: record.externalData.anticoagulant.source ?? 'Not recorded' },
            { label: 'Verified By', value: record.externalData.anticoagulant.verifiedBy ?? 'Not recorded' },
          ]}
        />

        <div>
          <h3 className="mb-3 text-lg font-semibold text-slate-950">Specimen</h3>
          <KeyValueGrid
            items={[
              { label: 'Collection Time', value: formatCaseDate(record.externalData.specimen.collectionTime) },
              { label: 'Tube Type', value: record.externalData.specimen.tubeType },
              { label: 'Fill Percentage', value: `${record.externalData.specimen.fillPercentage}%` },
              { label: 'Transport Minutes', value: String(record.externalData.specimen.transportMinutes) },
              { label: 'Line Draw', value: record.externalData.specimen.lineDraw ? 'Yes' : 'No' },
              { label: 'Clots Observed', value: record.externalData.specimen.clotsObserved ? 'Yes' : 'No' },
            ]}
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <h3 className="mb-3 text-lg font-semibold text-slate-950">Assays</h3>
            <JsonBlock value={record.externalData.assays} />
          </div>
          <div>
            <h3 className="mb-3 text-lg font-semibold text-slate-950">Clinical context</h3>
            <JsonBlock value={record.externalData.clinicalContext} />
          </div>
        </div>
      </div>
    </SectionCard>
  );
}

export function InternalComputedSection({ record }: { record: Case }) {
  const hasValues = record.internalComputed && Object.keys(record.internalComputed).length > 0;

  return (
    <SectionCard title="Internal computed fields">
      {hasValues ? <JsonBlock value={record.internalComputed} /> : <EmptyState message="No computed fields recorded yet." />}
    </SectionCard>
  );
}

export function WorkflowsSection({ record }: { record: Case }) {
  const workflowEntries = record.workflows ? Object.entries(record.workflows).filter(([, value]) => value !== undefined) : [];

  return (
    <SectionCard title="Workflow outputs">
      {workflowEntries.length > 0 ? (
        <div className="space-y-4">
          {workflowEntries.map(([key, value]) => (
            <div key={key}>
              <h3 className="mb-3 text-lg font-semibold text-slate-950">{formatEnumLabel(key)}</h3>
              <JsonBlock value={value} />
            </div>
          ))}
        </div>
      ) : (
        <EmptyState message="No workflow outputs have been persisted for this case yet." />
      )}
    </SectionCard>
  );
}

export function OutputsSection({ record }: { record: Case }) {
  const outputs = record.standardizedOutputs;

  return (
    <SectionCard title="Standardized outputs">
      {outputs ? (
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-950">Comments</h3>
            {outputs.comments.length > 0 ? (
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-700">
                {outputs.comments.map((comment) => (
                  <li key={comment}>{comment}</li>
                ))}
              </ul>
            ) : (
              <EmptyState message="No standardized comments recorded yet." />
            )}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-950">Report note</h3>
            <p className="mt-2 text-sm text-slate-700">{outputs.reportNote ?? 'No report note recorded yet.'}</p>
          </div>
        </div>
      ) : (
        <EmptyState message="No standardized outputs generated yet." />
      )}
    </SectionCard>
  );
}

export function AlertsSection({ record }: { record: Case }) {
  return (
    <SectionCard title="Alerts">
      {record.alerts.length > 0 ? (
        <ul className="space-y-3">
          {record.alerts.map((alert) => {
            let createdAtValue = 'unknown';
            if (alert.createdAt instanceof Date) {
              createdAtValue = alert.createdAt.toISOString();
            } else if (typeof alert.createdAt === 'string') {
              createdAtValue = alert.createdAt;
            } else if (alert.createdAt) {
              createdAtValue = String(alert.createdAt);
            }

            return (
              <li key={`${alert.type}-${createdAtValue}-${alert.message}`} className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                <p className="text-sm font-semibold text-amber-900">{formatEnumLabel(alert.type)}</p>
                <p className="mt-1 text-sm text-amber-800">{alert.message}</p>
                <p className="mt-2 text-xs text-amber-700">Created {formatCaseDate(alert.createdAt)}</p>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState message="No alerts recorded for this case." />
      )}
    </SectionCard>
  );
}

export function AuditTimelineSection({ entries, error }: { entries: AuditEntry[]; error?: string }) {
  let content: React.ReactNode;

  if (error) {
    content = <EmptyState message={error} />;
  } else if (entries.length > 0) {
    content = (
      <ol className="space-y-4">
        {entries.map((entry) => (
          <li key={entry.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-slate-950">{formatEnumLabel(entry.eventType)}</p>
              <p className="text-xs text-slate-500">{formatCaseDate(entry.createdAt)}</p>
            </div>
            <p className="mt-2 text-sm text-slate-600">User: {entry.userId ?? 'System'}</p>
            {typeof entry.metadata === 'object' && entry.metadata !== null && 'callLog' in entry.metadata ? (
              <div className="mt-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
                <p className="font-medium">Escalation call log</p>
                <JsonBlock value={entry.metadata} />
              </div>
            ) : (
              <div className="mt-3">
                <JsonBlock value={entry.metadata} />
              </div>
            )}
          </li>
        ))}
      </ol>
    );
  } else {
    content = <EmptyState message="No audit entries recorded for this case yet." />;
  }

  return <SectionCard title="Audit timeline">{content}</SectionCard>;
}

export function CaseDetailSections({
  record,
  auditEntries,
  auditError,
}: {
  record: Case;
  auditEntries: AuditEntry[];
  auditError?: string;
}) {
  return (
    <div className="space-y-6">
      <CaseSummarySection record={record} />
      <WorkflowLinks caseId={record.id ?? 'Unknown'} record={record} />
      <ExternalDataSection record={record} />
      <InternalComputedSection record={record} />
      <WorkflowsSection record={record} />
      <OutputsSection record={record} />
      {record.id ? <StandardizedOutputsPanel caseId={record.id} outputs={record.standardizedOutputs} /> : null}
      {record.id ? (
        <ConsultNotePanel
          caseId={record.id}
          patientId={record.externalData.patientId}
          comments={record.standardizedOutputs?.comments ?? []}
          reportNote={record.standardizedOutputs?.reportNote}
        />
      ) : null}
      <AlertsSection record={record} />
      <AuditTimelineSection entries={auditEntries} error={auditError} />
    </div>
  );
}
