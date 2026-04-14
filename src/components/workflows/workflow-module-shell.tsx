'use client';

/**
 * Workflow Module Shell - Shared layout for all workflow modules
 * Structure: PageHeader, CaseContextBanner, InputPanel, ActionBar, ClinicalResultPanel, StandardizedOutputPanel, NextWorkflowPanel
 */

import { ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/design-system/page-header';
import { CaseContextBanner, CaseContextBannerFromCase } from '@/components/design-system/case-context-banner';
import { WorkflowProgressStrip, WorkflowStep, StepState, StepInfo } from '@/components/design-system/workflow-progress-strip';
import { ClinicalResultPanel, ResultMode, ConfidenceLevel } from '@/components/design-system/clinical-result-panel';
import { StandardizedOutputPanel } from '@/components/design-system/standardized-output-panel';
import { ActionRail } from '@/components/design-system/action-rail';
import { StatusChip } from '@/components/design-system/status-chip';
import type { Case } from '@/domains/cases';

interface WorkflowModuleShellProps {
  title: string;
  description: string;
  moduleId: string;
  caseData?: Case;
  initialCaseId?: string;
  resultMode?: ResultMode;
  resultTitle?: string;
  resultConfidenceLevel?: ConfidenceLevel; // TKT-0090
  resultRationale?: ReactNode;
  resultEvidence?: string[];
  resultRequiredActions?: string[];
  resultNextActions?: string[];
  resultStandardizedComment?: string;
  onSaveResult?: () => void;
  onCopyResult?: () => void;
  onEscalate?: () => void;
  onContinue?: () => void;
  children: ReactNode; // InputPanel content
  outputTemplates?: Parameters<typeof StandardizedOutputPanel>[0]['templates'];
  onSaveOutput?: Parameters<typeof StandardizedOutputPanel>[0]['onSave'];
  onCopyOutput?: Parameters<typeof StandardizedOutputPanel>[0]['onCopy'];
  showResult?: boolean;
  nextWorkflowHref?: string;
  nextWorkflowLabel?: string;
  isNextWorkflowAvailable?: boolean;
}

function NextWorkflowPanel({ 
  href, 
  label, 
  isAvailable,
  caseId
}: { 
  href: string; 
  label: string; 
  isAvailable: boolean;
  caseId?: string;
}) {
  const fullHref = caseId ? `${href}?caseId=${caseId}` : href;
  
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-700">Next Workflow</p>
          <p className="text-sm text-slate-500">{label}</p>
        </div>
        {isAvailable ? (
          <Link 
            href={fullHref}
            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Continue →
          </Link>
        ) : (
          <span className="rounded-md bg-slate-100 px-4 py-2 text-sm text-slate-400">
            Not available
          </span>
        )}
      </div>
    </div>
  );
}

export function WorkflowModuleShell({
  title,
  description,
  moduleId,
  caseData,
  initialCaseId,
  resultMode = 'neutral',
  resultTitle = 'Result',
  resultConfidenceLevel, // TKT-0090
  resultRationale,
  resultEvidence,
  resultRequiredActions,
  resultNextActions,
  resultStandardizedComment,
  onSaveResult,
  onCopyResult,
  onEscalate,
  onContinue,
  children,
  outputTemplates,
  onSaveOutput,
  onCopyOutput,
  showResult = false,
  nextWorkflowHref,
  nextWorkflowLabel,
  isNextWorkflowAvailable = false,
}: WorkflowModuleShellProps) {
  const router = useRouter();
  
  // Calculate step states with relevance logic
  const workflows = caseData?.workflows || {};
  const anticoagulant = caseData?.externalData?.anticoagulant;
  const hasAnticoagulant = anticoagulant && anticoagulant.type !== 'NONE';
  
  // DIC is relevant if both PT/aPTT prolonged or screening shows BOTH_PROLONGED
  const dicRelevant = workflows.screening?.pattern === 'BOTH_PROLONGED';
  
  // Hemorrhage is relevant if active bleeding scenario
  const hemorrhageRelevant = caseData?.suggestedScenario?.includes('hemorrhage') || 
                             caseData?.suggestedScenario?.includes('bleeding');
  
  const stepStates: Record<WorkflowStep, StepState | StepInfo> = {
    specimen_integrity: workflows.specimenIntegrity 
      ? { state: 'completed' }
      : moduleId === 'specimen_integrity' 
        ? { state: 'active' }
        : { state: 'not_started' },
    
    screening: workflows.screening 
      ? { state: 'completed' }
      : workflows.specimenIntegrity?.decision !== 'ACCEPT'
        ? { 
            state: 'blocked', 
            blockedReason: 'Complete Specimen Integrity first and ensure specimen is ACCEPTED' 
          }
        : moduleId === 'screening' 
          ? { state: 'active' }
          : { state: 'not_started' },
    
    anticoagulant: workflows.anticoagulant 
      ? { state: 'completed' }
      : !hasAnticoagulant
        ? { 
            state: 'blocked', 
            blockedReason: 'Patient has no anticoagulant exposure - this workflow is not applicable' 
          }
        : moduleId === 'anticoagulant' 
          ? { state: 'active' }
          : { state: 'not_started' },
    
    dic: workflows.dic 
      ? { state: 'completed' }
      : !dicRelevant
        ? { 
            state: 'blocked', 
            blockedReason: 'DIC scoring requires both PT and aPTT prolonged (BOTH_PROLONGED pattern)' 
          }
        : moduleId === 'dic' 
          ? { state: 'active' }
          : dicRelevant 
            ? { state: 'urgent' }
            : { state: 'not_started' },
    
    hemorrhage: workflows.hemorrhage 
      ? { state: 'completed' }
      : !hemorrhageRelevant
        ? { 
            state: 'blocked', 
            blockedReason: 'No active bleeding scenario - this workflow is not applicable' 
          }
        : moduleId === 'hemorrhage' 
          ? { state: 'active' }
          : { state: 'not_started' },
  };

  const breadcrumbs = [
    { label: 'Workflows', href: '/workflows' },
    { label: title },
  ];

  // Map workflow steps to URLs
  const stepUrls: Record<WorkflowStep, string> = {
    specimen_integrity: '/workflows/triage',
    screening: '/workflows/screening',
    anticoagulant: '/workflows/anticoagulant',
    dic: '/workflows/dic',
    hemorrhage: '/workflows/major-hemorrhage',
  };

  // Handle step click - navigate to workflow with case context
  const handleStepClick = (step: WorkflowStep | 'case_overview') => {
    if (step === 'case_overview') {
      if (caseData?.id) {
        router.push(`/cases/${caseData.id}`);
      }
      return;
    }

    const url = stepUrls[step];
    if (caseData?.id) {
      router.push(`${url}?caseId=${caseData.id}`);
    } else {
      router.push(url);
    }
  };

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <PageHeader
        breadcrumbs={breadcrumbs}
        title={title}
        subtitle={description}
      />

      {/* Case Context Banner */}
      {caseData ? (
        <CaseContextBannerFromCase caseData={caseData} />
      ) : initialCaseId ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
          <p className="text-sm text-amber-800">
            Case context loading... ID: {initialCaseId.slice(0, 12)}
          </p>
        </div>
      ) : (
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <p className="text-sm text-slate-600">
            No case selected. Select a case to prefill workflow data.
          </p>
        </div>
      )}

      {/* Workflow Progress Strip */}
      <WorkflowProgressStrip 
        steps={stepStates} 
        activeStep={moduleId as any} 
        onStepClick={handleStepClick}
      />

      {/* Blocked Workflow Warning */}
      {(() => {
        const currentStepData = stepStates[moduleId as WorkflowStep];
        const currentState = typeof currentStepData === 'string' ? currentStepData : currentStepData?.state;
        const blockedReason = typeof currentStepData === 'object' ? currentStepData?.blockedReason : undefined;
        
        if (currentState === 'blocked' && blockedReason) {
          return (
            <div className="rounded-lg border-2 border-amber-300 bg-amber-50 p-4">
              <div className="flex items-start gap-3">
                <div className="text-2xl">⚠️</div>
                <div className="flex-1">
                  <h3 className="font-semibold text-amber-900 mb-1">Workflow Not Applicable</h3>
                  <p className="text-sm text-amber-800">{blockedReason}</p>
                </div>
              </div>
            </div>
          );
        }
        return null;
      })()}

      {/* Input Panel */}
      <div className="rounded-lg border border-slate-200 bg-white p-4">
        {children}
      </div>

      {/* Action Bar */}
      <ActionRail
        actions={[
          {
            type: 'continue',
            label: 'Run Evaluation',
            onClick: () => {
              console.log('Run Evaluation clicked, onContinue:', onContinue);
              onContinue?.();
            },
            variant: 'primary',
          },
          ...(onEscalate ? [{
            type: 'escalate' as const,
            label: 'Escalate',
            onClick: onEscalate,
            variant: 'danger' as const,
          }] : []),
        ]}
      />

      {/* Clinical Result Panel */}
      {showResult && (
        <ClinicalResultPanel
          mode={resultMode}
          title={resultTitle}
          caseId={caseData?.id}
          confidenceLevel={resultConfidenceLevel} // TKT-0090
          rationale={resultRationale || 'No rationale provided'}
          evidence={resultEvidence}
          requiredActions={resultRequiredActions}
          nextActions={resultNextActions}
          standardizedComment={resultStandardizedComment}
          onSave={onSaveResult}
          onCopy={onCopyResult}
          onContinue={onContinue}
        />
      )}

      {/* Standardized Output Panel */}
      {outputTemplates && outputTemplates.length > 0 && (
        <StandardizedOutputPanel
          templates={outputTemplates}
          onSave={onSaveOutput || (() => {})}
          onCopy={onCopyOutput || (() => {})}
        />
      )}

      {/* Next Workflow Panel */}
      {nextWorkflowHref && nextWorkflowLabel && (
        <NextWorkflowPanel
          href={nextWorkflowHref}
          label={nextWorkflowLabel}
          isAvailable={isNextWorkflowAvailable}
          caseId={caseData?.id}
        />
      )}
    </div>
  );
}
