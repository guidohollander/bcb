'use client';

// CHG-0073: Keep active case aligned with opened case detail
// Clinical Case Detail - Interpretation Dossier
// Supports: detect → verify → interpret → assess → decide → output → document

import { useEffect } from 'react';
import { PageHeader } from '@/components/design-system/page-header';
import { ActionRail } from '@/components/design-system/action-rail';
import { StandardizedOutputPanel } from '@/components/design-system/standardized-output-panel';
import { TechnicalEvidenceAccordion } from '@/components/design-system/technical-evidence-accordion';
import { StatusChip } from '@/components/design-system/status-chip';
import { useActiveCase } from '@/components/providers/active-case-provider';
import type { Case } from '@/domains/cases';
import { formatCaseDate, formatEnumLabel, getCaseDisplayName } from './cases-list-view-model';

interface ClinicalCaseDetailProps {
  caseData: Case;
}

// Panel Component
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

// Summary Card
function SummaryCard({ label, value, subvalue }: { label: string; value: string; subvalue?: string }) {
  return (
    <div className="rounded bg-slate-50 p-2">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="font-medium text-slate-900">{value}</p>
      {subvalue && <p className="text-xs text-slate-500">{subvalue}</p>}
    </div>
  );
}

// Case Identity Panel
function CaseIdentityPanel({ caseData }: { caseData: Case }) {
  return (
    <Panel title="Case Identity">
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard label="Case" value={getCaseDisplayName(caseData)} subvalue={`MRN: ${caseData.externalData.mrn}`} />
        <SummaryCard label="Provider" value={caseData.externalData.orderingProvider ?? 'Not recorded'} />
        <SummaryCard label="Created" value={formatCaseDate(caseData.createdAt)} />
      </div>
    </Panel>
  );
}

// Clinical Summary Panel - TKT-0079
function ClinicalSummaryPanel({ caseData }: { caseData: Case }) {
  const workflows = caseData.workflows || {};
  const pattern = workflows.screening?.pattern;
  const specimenDecision = workflows.specimenIntegrity?.decision;
  
  const hasSpecimen = !!workflows.specimenIntegrity;
  const hasScreening = !!workflows.screening;
  
  let riskLevel = 'Not assessed';
  let riskVariant: 'neutral' | 'warning' | 'critical' = 'neutral';
  
  if (caseData.suggestedScenario === 'MAJOR_HEMORRHAGE') {
    riskLevel = 'Critical - Hemorrhage';
    riskVariant = 'critical';
  } else if (caseData.suggestedScenario === 'SUSPECTED_DIC') {
    riskLevel = 'High - DIC Suspected';
    riskVariant = 'critical';
  } else if (pattern === 'BOTH_PROLONGED') {
    riskLevel = 'Moderate - Multiple defects';
    riskVariant = 'warning';
  } else if (pattern) {
    riskLevel = 'Low - Single defect';
    riskVariant = 'neutral';
  }

  let blocker: string | null = null;
  if (!hasSpecimen) {
    blocker = 'Awaiting specimen triage';
  } else if (!hasScreening) {
    blocker = 'Awaiting screening';
  } else if (specimenDecision === 'RECOLLECT') {
    blocker = 'Recollection required';
  }

  return (
    <Panel title="Interpretation Snapshot">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <p className="text-xs text-slate-500">Current Pattern</p>
          <p className="font-medium text-slate-900">
            {pattern ? formatEnumLabel(pattern) : 'Not determined'}
          </p>
        </div>
        {/* TKT-0098: Show confidence level if available */}
        <div>
          <p className="text-xs text-slate-500">Confidence</p>
          <p className={`font-medium ${
            workflows.screening?.confidenceLevel === 'HIGH' ? 'text-emerald-600' :
            workflows.screening?.confidenceLevel === 'MODERATE' ? 'text-amber-600' :
            workflows.screening?.confidenceLevel === 'LOW' ? 'text-rose-600' :
            'text-slate-400'
          }`}>
            {workflows.screening?.confidenceLevel ? `${workflows.screening.confidenceLevel} CONFIDENCE` : 'Not assessed'}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Risk Level</p>
          <StatusChip variant={riskVariant} label={riskLevel} />
        </div>
        <div>
          <p className="text-xs text-slate-500">Current Blocker</p>
          <p className={`font-medium ${blocker ? 'text-rose-600' : 'text-emerald-600'}`}>
            {blocker ?? 'None - Proceed with workflow'}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Output Status</p>
          <StatusChip 
            variant={caseData.standardizedOutputs?.comments?.length ? 'success' : 'warning'} 
            label={caseData.standardizedOutputs?.comments?.length ? 'Complete' : 'Pending'} 
          />
        </div>
      </div>
    </Panel>
  );
}

// External Data Summary
function ExternalDataSummary({ caseData }: { caseData: Case }) {
  const { assays } = caseData.externalData;
  
  return (
    <Panel title="Assay Results">
      <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {assays.ptInr && (
          <SummaryCard 
            label="PT/INR" 
            value={`${assays.ptInr.value} ${assays.ptInr.unit}`}
            subvalue={assays.ptInr.reference ? `${assays.ptInr.reference.lower}-${assays.ptInr.reference.upper}` : undefined}
          />
        )}
        {assays.aptt && (
          <SummaryCard 
            label="aPTT" 
            value={`${assays.aptt.value} ${assays.aptt.unit}`}
            subvalue={assays.aptt.reference ? `${assays.aptt.reference.lower}-${assays.aptt.reference.upper}` : undefined}
          />
        )}
        {assays.tt && <SummaryCard label="TT" value={`${assays.tt.value} ${assays.tt.unit}`} />}
        {assays.fibrinogen && <SummaryCard label="Fibrinogen" value={`${assays.fibrinogen.value} ${assays.fibrinogen.unit}`} />}
        {assays.plateletCount && <SummaryCard label="Platelets" value={`${assays.plateletCount.value} ${assays.plateletCount.unit}`} />}
        {assays.dDimer && <SummaryCard label="D-Dimer" value={`${assays.dDimer.value} ${assays.dDimer.unit}`} />}
      </div>
    </Panel>
  );
}

// Specimen Summary
function SpecimenSummary({ caseData }: { caseData: Case }) {
  const { specimen } = caseData.externalData;
  const decision = caseData.workflows?.specimenIntegrity?.decision;
  const qualityFlags = [
    specimen.clotsObserved ? 'Clots' : null,
    specimen.lineDraw ? 'Line draw' : null,
    specimen.highHematocritFlag ? 'High Hct' : null,
  ].filter(Boolean).join(', ') || 'None';
  let triageVariant: 'success' | 'warning' | 'critical' = 'critical';
  if (decision === 'ACCEPT') {
    triageVariant = 'success';
  } else if (decision === 'HOLD_REVIEW') {
    triageVariant = 'warning';
  }
  
  return (
    <Panel title="Specimen">
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard label="Collection" value={formatCaseDate(specimen.collectionTime)} />
        <SummaryCard label="Tube" value={specimen.tubeType} subvalue={`${specimen.fillPercentage}% fill`} />
        <SummaryCard label="Quality Flags" value={qualityFlags} />
        <div className="rounded bg-slate-50 p-2">
          <p className="text-xs text-slate-500">Triage Decision</p>
          {decision ? (
            <StatusChip variant={triageVariant} label={formatEnumLabel(decision)} />
          ) : (
            <p className="text-sm text-slate-500">Not assessed</p>
          )}
        </div>
      </div>
    </Panel>
  );
}

// Clinical Context Summary
function ClinicalContextSummary({ caseData }: { caseData: Case }) {
  const { clinicalContext: context, anticoagulant } = caseData.externalData;
  const riskFactors = [
    context.bleedingSymptoms ? 'Bleeding' : null,
    context.thromboticRisk ? 'Thrombotic' : null,
    context.dicRiskFactors ? 'DIC' : null,
    context.pregnancyStatus ? 'Pregnancy' : null,
  ].filter(Boolean).join(', ') || 'None reported';
  
  return (
    <Panel title="Clinical Context">
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard 
          label="Indication" 
          value={context.indication || 'Not recorded'} 
        />
        <SummaryCard 
          label="Anticoagulant" 
          value={anticoagulant.type === 'NONE' ? 'None' : formatEnumLabel(anticoagulant.type)}
          subvalue={anticoagulant.lastDoseAt ? `Last dose: ${formatCaseDate(anticoagulant.lastDoseAt)}` : undefined}
        />
        <SummaryCard 
          label="Risk Factors" 
          value={riskFactors}
        />
        <SummaryCard label="Location" value={context.location || 'Not recorded'} />
      </div>
    </Panel>
  );
}

// Alerts Panel
function AlertsPanel({ caseData }: { caseData: Case }) {
  if (caseData.alerts.length === 0) {
    return (
      <Panel title="Alerts">
        <p className="text-sm text-slate-500">No active alerts</p>
      </Panel>
    );
  }

  return (
    <Panel title={`Alerts (${caseData.alerts.length})`}>
      <ul className="space-y-2">
        {caseData.alerts.map((alert) => (
          <li key={`${alert.type}-${String(alert.createdAt)}`} className="rounded border-l-4 border-amber-400 bg-amber-50 p-2">
            <p className="font-medium text-amber-900">{formatEnumLabel(alert.type)}</p>
            <p className="text-sm text-amber-800">{alert.message}</p>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export function ClinicalCaseDetail({ caseData: initialCaseData }: ClinicalCaseDetailProps) {
  const caseData = initialCaseData;
  const { setActiveCaseId } = useActiveCase();

  useEffect(() => {
    if (!caseData.id) {
      return;
    }

    setActiveCaseId(caseData.id);
  }, [caseData.id, setActiveCaseId]);
  
  // Build technical evidence sections
  const evidenceSections = [
    { id: 'assays', label: 'Raw Assay Data', content: caseData.externalData.assays },
    { id: 'context', label: 'Clinical Context', content: caseData.externalData.clinicalContext },
    { id: 'computed', label: 'Internal Computed', content: caseData.internalComputed },
    { id: 'workflows', label: 'Workflow Outputs', content: caseData.workflows },
  ].filter(s => s.content && Object.keys(s.content).length > 0);

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <PageHeader
        breadcrumbs={[
          { label: 'Cases', href: '/cases' },
          { label: getCaseDisplayName(caseData) },
        ]}
        title={getCaseDisplayName(caseData)}
        subtitle="Clinical interpretation and next actions"
      />

      {/* Closed Case Banner */}
      {caseData.status === 'CLOSED' && (
        <div className="rounded-lg border-2 border-emerald-300 bg-emerald-50 p-4">
          <div className="flex items-center gap-3">
            <div className="text-2xl">✅</div>
            <div>
              <h3 className="font-semibold text-emerald-900">Case Closed</h3>
              <p className="text-sm text-emerald-700">This case has been completed and archived. No further actions can be taken.</p>
            </div>
          </div>
        </div>
      )}

      {/* Action Rail */}
      <ActionRail
        actions={[
          {
            type: 'generate_output' as const,
            label: 'Output',
            href: '#output',
            variant: 'secondary' as const,
          },
          ...(caseData.status !== 'CLOSED' ? [{
            type: 'escalate' as const,
            label: 'Escalate',
            href: '#escalate',
            variant: 'danger' as const,
          }] : []),
        ]}
      />

      {/* Clinical Summary - TKT-0079 */}
      <ClinicalSummaryPanel caseData={caseData} />

      {/* Case Identity */}
      <CaseIdentityPanel caseData={caseData} />

      {/* Data Panels */}
      <ExternalDataSummary caseData={caseData} />
      <SpecimenSummary caseData={caseData} />
      <ClinicalContextSummary caseData={caseData} />

      {/* Standardized Output */}
      {caseData.id && (
        <div id="output">
          <StandardizedOutputPanel
            templates={[
              {
                id: 'consult',
                label: 'Consultation Note',
                content: `Coagulation consultation for {{patient_id}}.\n\nPattern: {{pattern}}\n\nRecommendations:\n{{recommendations}}`,
                tokens: ['patient_id', 'pattern', 'recommendations'],
              },
              {
                id: 'result',
                label: 'Result Comment',
                content: `Coagulation studies show {{pattern}}. Clinical correlation recommended.`,
                tokens: ['pattern'],
              },
            ]}
            onSave={() => {}}
            onCopy={(text) => navigator.clipboard.writeText(text)}
          />
        </div>
      )}

      {/* Alerts */}
      <AlertsPanel caseData={caseData} />

      {/* Technical Evidence - Collapsed by default */}
      <TechnicalEvidenceAccordion sections={evidenceSections} />
    </div>
  );
}
