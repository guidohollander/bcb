'use client';

// CHG-0074: Clickable workflow strip with skipped-step handling
/**
 * WorkflowProgressStrip - Used on case detail and optionally modules
 * Steps: specimen integrity, screening interpretation, anticoagulant interference, DIC scoring, major hemorrhage support
 * Each step can be: not_started, active, blocked, completed, urgent, skipped
 */

import { WorkflowStepChip } from './status-chip';

export type WorkflowStep = 
  | 'specimen_integrity' 
  | 'screening' 
  | 'anticoagulant' 
  | 'dic' 
  | 'hemorrhage';

export type WorkflowStripStep = WorkflowStep | 'case_overview';

export type StepState = 'not_started' | 'active' | 'blocked' | 'completed' | 'urgent' | 'skipped';

export interface StepInfo {
  detail?: string;
  state: StepState;
  blockedReason?: string;
}

interface WorkflowProgressStripProps {
  steps: Record<WorkflowStep, StepState | StepInfo>;
  activeStep?: WorkflowStripStep;
  onStepClick?: (step: WorkflowStripStep) => void;
  preferredStep?: WorkflowStripStep;
  leadingStep?: {
    blockedReason?: string;
    detail?: string;
    label: string;
    state: StepState;
    step: 'case_overview';
  };
}

const stepLabels: Record<WorkflowStep, string> = {
  specimen_integrity: 'Specimen Integrity',
  screening: 'Screening',
  anticoagulant: 'Anticoagulant',
  dic: 'DIC Scoring',
  hemorrhage: 'Hemorrhage',
};

const stepOrder: WorkflowStep[] = [
  'specimen_integrity',
  'screening',
  'anticoagulant',
  'dic',
  'hemorrhage',
];

export function WorkflowProgressStrip({ steps, activeStep, onStepClick, preferredStep, leadingStep }: WorkflowProgressStripProps) {
  const orderedSteps = leadingStep
    ? [leadingStep.step, ...stepOrder]
    : stepOrder;

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <div className="flex flex-wrap items-center gap-2">
        {orderedSteps.map((step, index) => {
          const stepData = step === 'case_overview' ? leadingStep : steps[step];
          const state = typeof stepData === 'string' ? stepData : stepData?.state ?? 'not_started';
          const detail = typeof stepData === 'object' ? stepData?.detail : undefined;
          const blockedReason = typeof stepData === 'object' ? stepData?.blockedReason : undefined;
          const isActive = activeStep === step;
          const isPreferred = preferredStep === step && state !== 'completed' && state !== 'skipped';
          const isSkipped = state === 'skipped';
          const isWaiting = state === 'blocked';
          const label = step === 'case_overview' ? leadingStep?.label ?? 'Case' : stepLabels[step];
          
          return (
            <div key={step} className="flex items-center">
              <div className="relative group">
                {(() => {
                  let buttonStateClass = 'bg-slate-50 text-slate-700 hover:bg-slate-100';
                  if (isActive) {
                    buttonStateClass = 'bg-slate-900 text-white';
                  } else if (isPreferred) {
                    buttonStateClass = 'bg-sky-700 text-white hover:bg-sky-800';
                  } else if (isSkipped) {
                    buttonStateClass = 'cursor-not-allowed bg-slate-50 text-slate-400';
                  } else if (isWaiting) {
                    buttonStateClass = 'bg-amber-50 text-amber-800 hover:bg-amber-100';
                  }

                  const cursorClass = onStepClick && !isSkipped ? 'cursor-pointer' : 'cursor-default';

                  return (
                <button
                  type="button"
                  onClick={() => !isSkipped && onStepClick?.(step)}
                  disabled={!onStepClick || isSkipped}
                  className={`
                    flex flex-col items-start gap-1 rounded-md px-3 py-2 text-sm transition
                    ${buttonStateClass}
                    ${cursorClass}
                  `}
                  title={blockedReason}
                >
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{label}</span>
                    <WorkflowStepChip state={state} />
                    {isPreferred ? <span className="text-xs font-semibold">Continue</span> : null}
                  </span>
                  {detail ? <span className="text-left text-xs opacity-80">{detail}</span> : null}
                </button>
                  );
                })()}
                {blockedReason && (
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-10">
                    <div className="bg-slate-800 text-white text-xs rounded px-3 py-2 whitespace-nowrap shadow-lg">
                      <div className="font-medium mb-1">{state === 'skipped' ? 'Skipped' : 'Waiting'}</div>
                      <div>{blockedReason}</div>
                      <div className="absolute left-1/2 top-full -translate-x-1/2 border-4 border-transparent border-t-slate-800" />
                    </div>
                  </div>
                )}
              </div>
              {index < orderedSteps.length - 1 && (
                <span className="mx-2 text-slate-300">→</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

type WorkflowStateSource = {
  anticoagulant?: unknown;
  dic?: unknown;
  hemorrhage?: unknown;
  screening?: {
    pattern?: string;
  } | null;
  specimenIntegrity?: {
    decision?: string;
  } | null;
};

// Helper to derive step states from case workflows
export function getStepStatesFromCase(workflows: WorkflowStateSource | null | undefined): Record<WorkflowStep, StepState> {
  const specimenIntegrity = workflows?.specimenIntegrity;
  const screening = workflows?.screening;

  let screeningState: StepState = 'not_started';
  if (screening) {
    screeningState = 'completed';
  } else if (specimenIntegrity?.decision === 'ACCEPT') {
    screeningState = 'active';
  }

  let anticoagulantState: StepState = 'not_started';
  if (workflows?.anticoagulant) {
    anticoagulantState = 'completed';
  } else if (screening) {
    anticoagulantState = 'active';
  }

  let dicState: StepState = 'not_started';
  if (workflows?.dic) {
    dicState = 'completed';
  } else if (screening?.pattern === 'BOTH_PROLONGED') {
    dicState = 'urgent';
  }

  return {
    specimen_integrity: specimenIntegrity ? 'completed' : 'not_started',
    screening: screeningState,
    anticoagulant: anticoagulantState,
    dic: dicState,
    hemorrhage: workflows?.hemorrhage ? 'completed' : 'not_started',
  };
}
