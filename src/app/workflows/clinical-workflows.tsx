'use client';

// Clinical Workflows Landing - Operational awareness with stage map

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/design-system/page-header';
import { CaseContextBanner } from '@/components/design-system/case-context-banner';
import { WorkflowStepChip } from '@/components/design-system/status-chip';
import type { Case } from '@/domains/cases';

type WorkflowStep = {
  id: string;
  name: string;
  description: string;
  href: string;
  state: 'not_started' | 'active' | 'blocked' | 'completed' | 'urgent';
};

interface ClinicalWorkflowsProps {
  cases: { id: string; patientId: string; status: string; scenario: string; urgency: string }[];
  selectedCase?: Case;
}

const workflowSteps: Omit<WorkflowStep, 'state'>[] = [
  {
    id: 'triage',
    name: 'Specimen Integrity Triage',
    description: 'Run specimen quality gates and record triage outcomes',
    href: '/workflows/triage',
  },
  {
    id: 'screening',
    name: 'Screening Interpretation',
    description: 'Interpret PT/aPTT patterns and trigger reflex tests',
    href: '/workflows/screening',
  },
  {
    id: 'anticoagulant',
    name: 'Anticoagulant Interference',
    description: 'Assess anticoagulant impact on test results',
    href: '/workflows/anticoagulant',
  },
  {
    id: 'dic',
    name: 'DIC Scoring',
    description: 'Apply ISTH criteria and compute DIC score',
    href: '/workflows/dic',
  },
  {
    id: 'hemorrhage',
    name: 'Major Hemorrhage Support',
    description: 'Activate rapid mode and manage escalation calls',
    href: '/workflows/major-hemorrhage',
  },
];

function WorkflowProgressSummary({ steps }: { steps: WorkflowStep[] }) {
  const completed = steps.filter(s => s.state === 'completed').length;
  const active = steps.filter(s => s.state === 'active' || s.state === 'urgent').length;
  const blocked = steps.filter(s => s.state === 'blocked').length;
  const total = steps.length;
  
  return (
    <div className="mb-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-700">
            Workflow Progress: <span className="text-slate-900">{completed}</span> of {total} completed
          </p>
          <p className="text-xs text-slate-500">
            {active > 0 ? `${active} ready to run` : blocked > 0 ? `${blocked} waiting on previous steps` : 'All workflows accessible'}
          </p>
        </div>
        <div className="flex gap-1">
          {steps.map((step, i) => (
            <div 
              key={step.id}
              className={`h-2 w-8 rounded-full ${
                step.state === 'completed' ? 'bg-emerald-500' :
                step.state === 'active' ? 'bg-sky-500' :
                step.state === 'urgent' ? 'bg-rose-500' :
                step.state === 'blocked' ? 'bg-slate-300' :
                'bg-slate-200'
              }`}
              title={`${i + 1}. ${step.name}: ${step.state}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function WorkflowStageMap({ 
  steps, 
  selectedCase 
}: { 
  steps: WorkflowStep[]; 
  selectedCase?: Case 
}) {
  // Find the next active/urgent step
  const nextStep = steps.find(s => s.state === 'active' || s.state === 'urgent');
  
  return (
    <div className="space-y-2">
      <WorkflowProgressSummary steps={steps} />
      
      {steps.map((step, index) => {
        const isNext = nextStep?.id === step.id;
        
        return (
          <div 
            key={step.id} 
            className={`flex items-center gap-3 rounded-lg border p-3 ${
              step.state === 'active' ? 'border-sky-400 bg-sky-50 ring-1 ring-sky-200' :
              step.state === 'completed' ? 'border-emerald-200 bg-emerald-50/30' :
              step.state === 'blocked' ? 'border-slate-300 bg-slate-100 opacity-75' :
              step.state === 'urgent' ? 'border-rose-400 bg-rose-50 ring-1 ring-rose-200' :
              'border-slate-200 bg-white'
            }`}
          >
            <div className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium ${
              step.state === 'completed' ? 'bg-emerald-100 text-emerald-700' :
              step.state === 'active' ? 'bg-sky-100 text-sky-700' :
              step.state === 'urgent' ? 'bg-rose-100 text-rose-700' :
              step.state === 'blocked' ? 'bg-slate-200 text-slate-500' :
              'bg-slate-100 text-slate-600'
            }`}>
              {step.state === 'completed' ? '✓' : index + 1}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className={`font-medium ${
                  step.state === 'blocked' ? 'text-slate-500' : 'text-slate-900'
                }`}>{step.name}</h3>
                <WorkflowStepChip state={step.state} />
                {isNext && (
                  <span className="rounded bg-sky-100 px-2 py-0.5 text-xs font-medium text-sky-700">
                    NEXT →
                  </span>
                )}
              </div>
              <p className={`text-sm ${
                step.state === 'blocked' ? 'text-slate-400' : 'text-slate-500'
              }`}>{step.description}</p>
            </div>
            <div className="flex gap-2">
              <Link 
                href={selectedCase ? `${step.href}?caseId=${selectedCase.id}` : step.href}
                className={`rounded border px-3 py-1.5 text-sm font-medium ${
                  step.state === 'completed' 
                    ? 'border-emerald-300 bg-white text-emerald-700 hover:bg-emerald-50' :
                  step.state === 'active' || step.state === 'urgent'
                    ? 'border-sky-500 bg-sky-600 text-white hover:bg-sky-700 shadow-sm' :
                  step.state === 'blocked'
                    ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed' :
                    'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {step.state === 'completed' ? 'Review' : 
                 step.state === 'active' || step.state === 'urgent' ? 'Start →' : 
                 step.state === 'blocked' ? 'Locked' : 'Open'}
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function CaseSelector({ 
  cases, 
  selectedCase 
}: { 
  cases: ClinicalWorkflowsProps['cases']; 
  selectedCase?: Case;
}) {
  // Use the full selectedCase object directly, not a lookup
  const selectedCaseId = selectedCase?.id;

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <h3 className="mb-3 text-sm font-semibold text-slate-800">Case Context</h3>
      
      {selectedCase ? (
        <CaseContextBanner
          caseId={selectedCase.id || 'unknown'}
          patientId={selectedCase.externalData?.patientId || 'Unknown'}
          urgency={selectedCase.urgency}
          status={selectedCase.status}
          scenario={selectedCase.scenario}
          compact
        />
      ) : (
        <div className="rounded border border-dashed border-slate-300 p-4 text-center">
          <p className="text-sm text-slate-500">No case selected</p>
          <p className="mt-1 text-xs text-slate-400">Select a case to prefill workflow data</p>
        </div>
      )}

      <div className="mt-3">
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">Select Case</p>
        <div className="max-h-48 overflow-y-auto space-y-1">
          {cases.slice(0, 10).map(c => (
            <Link
              key={c.id}
              href={`/workflows?caseId=${c.id}`}
              className={`flex items-center justify-between rounded p-2 text-sm ${
                c.id === selectedCaseId 
                  ? 'bg-sky-50 text-sky-900' 
                  : 'hover:bg-slate-50'
              }`}
            >
              <span>{c.patientId}</span>
              <span className={`text-xs ${
                c.urgency === 'STAT' ? 'text-rose-600' : 
                c.urgency === 'PRIORITY' ? 'text-amber-600' : 
                'text-slate-500'
              }`}>
                {c.urgency}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ClinicalWorkflows({ cases, selectedCase: serverCase }: ClinicalWorkflowsProps) {
  const searchParams = useSearchParams();
  const [clientCase, setClientCase] = useState<Case | undefined>(serverCase);
  const [isLoading, setIsLoading] = useState(!serverCase && !!searchParams.get('caseId'));
  
  // Client-side fetch as fallback
  useEffect(() => {
    const caseId = searchParams.get('caseId');
    if (serverCase || !caseId) return;
    
    setIsLoading(true);
    fetch(`/api/cases/${caseId}`)
      .then(res => res.json())
      .then(data => {
        if (data.data) {
          setClientCase(data.data);
        }
      })
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, [searchParams, serverCase]);
  
  // Use server case if available, otherwise client case
  const selectedCase = serverCase || clientCase;
  
  // Calculate step states based on selected case workflows
  const stepsWithState: WorkflowStep[] = workflowSteps.map(step => {
    if (!selectedCase) {
      return { ...step, state: 'not_started' };
    }
    
    // Determine state based on case workflows
    const workflows = selectedCase.workflows || {};
    let state: WorkflowStep['state'] = 'not_started';
    
    switch (step.id) {
      case 'triage':
        state = workflows.specimenIntegrity ? 'completed' : 'active';
        break;
      case 'screening':
        if (workflows.screening) state = 'completed';
        else state = workflows.specimenIntegrity ? 'active' : 'blocked';
        break;
      case 'anticoagulant':
        if (workflows.anticoagulant) state = 'completed';
        else state = workflows.screening ? 'active' : 'blocked';
        break;
      case 'dic':
        if (workflows.dic) state = 'completed';
        else state = selectedCase.scenario === 'SUSPECTED_DIC' ? 'urgent' : 'not_started';
        break;
      case 'hemorrhage':
        if (workflows.hemorrhage) state = 'completed';
        else state = selectedCase.scenario === 'MAJOR_HEMORRHAGE' ? 'urgent' : 'not_started';
        break;
    }
    
    return { ...step, state };
  });

  return (
    <div className="space-y-4">
      <PageHeader
        breadcrumbs={[{ label: 'Workflows', href: '/workflows' }]}
        title="Workflow Modules"
        subtitle="Clinical decision support workflows"
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        {/* Left: Workflow Stage Map */}
        <div className="space-y-4">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="text-sm text-slate-600">
              Process cases through the workflow sequence. Each step must be completed before proceeding to dependent workflows.
            </p>
          </div>
          <WorkflowStageMap steps={stepsWithState} selectedCase={selectedCase} />
        </div>

        {/* Right: Case Context Panel */}
        <div>
          <CaseSelector 
            cases={cases} 
            selectedCase={selectedCase} 
          />
        </div>
      </div>
    </div>
  );
}
