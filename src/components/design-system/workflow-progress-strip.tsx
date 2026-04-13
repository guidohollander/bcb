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
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="mb-3 flex items-center gap-2 text-xs font-medium text-slate-500 uppercase tracking-wide">
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        <span>Complete each step</span>
      </div>
      <div className="flex items-center">
        {orderedSteps.map((step, index) => {
          const stepData = step === 'case_overview' ? leadingStep : steps[step];
          const state = typeof stepData === 'string' ? stepData : stepData?.state ?? 'not_started';
          const detail = typeof stepData === 'object' ? stepData?.detail : undefined;
          const blockedReason = typeof stepData === 'object' ? stepData?.blockedReason : undefined;
          const isActive = activeStep === step;
          const isCaseOverview = step === 'case_overview';
          const isPreferred = preferredStep === step && state !== 'completed' && state !== 'skipped';
          const isSkipped = state === 'skipped';
          const isWaiting = state === 'blocked';
          const isCompleted = state === 'completed' || isCaseOverview;
          const label = step === 'case_overview' ? leadingStep?.label ?? 'Case' : stepLabels[step];
          const stepNumber = index + 1;
          const isFirst = index === 0;
          const isLast = index === orderedSteps.length - 1;
          
          let bgColor = 'bg-slate-100';
          let textColor = 'text-slate-700';
          let hoverClass = 'hover:bg-slate-200';
          let outlineStyle = {};
          
          if (isPreferred) {
            bgColor = 'bg-white';
            textColor = 'text-slate-900';
            hoverClass = 'hover:bg-slate-50';
            outlineStyle = { outline: '2px dashed #f43f5e', outlineOffset: '-2px' };
          } else if (isCompleted) {
            bgColor = 'bg-emerald-600';
            textColor = 'text-white';
            hoverClass = 'hover:bg-emerald-700';
          } else if (isActive) {
            bgColor = 'bg-slate-800';
            textColor = 'text-white';
            hoverClass = 'hover:bg-slate-900';
          } else if (isWaiting) {
            bgColor = 'bg-amber-100';
            textColor = 'text-amber-900';
            hoverClass = 'hover:bg-amber-200';
          } else if (isSkipped) {
            bgColor = 'bg-slate-50';
            textColor = 'text-slate-400';
            hoverClass = '';
          }

          const cursorClass = onStepClick && !isSkipped ? 'cursor-pointer' : 'cursor-default';
          
          return (
            <div key={step} className="relative group flex-shrink-0">
              <button
                type="button"
                onClick={() => !isSkipped && onStepClick?.(step)}
                disabled={!onStepClick || isSkipped}
                className={`
                  relative flex items-center gap-3 py-4 text-base font-medium transition
                  ${bgColor} ${textColor} ${hoverClass} ${cursorClass}
                  ${isFirst ? 'pl-6 pr-10' : isLast ? 'pl-6 pr-6' : 'pl-6 pr-10'}
                `}
                style={{
                  clipPath: isLast
                    ? 'polygon(0 0, 100% 0, 100% 100%, 0 100%)'
                    : 'polygon(0 0, calc(100% - 20px) 0, 100% 50%, calc(100% - 20px) 100%, 0 100%)',
                  minWidth: '180px',
                  ...outlineStyle
                }}
                title={blockedReason || detail}
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20 text-xs font-bold flex-shrink-0">
                  {isCompleted ? (
                    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    stepNumber
                  )}
                </span>
                <span className="whitespace-nowrap">{label}</span>
              </button>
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
