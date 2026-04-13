'use client';

/**
 * WorkflowProgressStrip - Used on case detail and optionally modules
 * Steps: specimen integrity, screening interpretation, anticoagulant interference, DIC scoring, major hemorrhage support
 * Each step can be: not_started, active, blocked, completed, urgent
 */

import { WorkflowStepChip } from './status-chip';

export type WorkflowStep = 
  | 'specimen_integrity' 
  | 'screening' 
  | 'anticoagulant' 
  | 'dic' 
  | 'hemorrhage';

export type StepState = 'not_started' | 'active' | 'blocked' | 'completed' | 'urgent';

export interface StepInfo {
  state: StepState;
  blockedReason?: string;
}

interface WorkflowProgressStripProps {
  steps: Record<WorkflowStep, StepState | StepInfo>;
  activeStep?: WorkflowStep;
  onStepClick?: (step: WorkflowStep) => void;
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

export function WorkflowProgressStrip({ steps, activeStep, onStepClick }: WorkflowProgressStripProps) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <div className="flex flex-wrap items-center gap-2">
        {stepOrder.map((step, index) => {
          const stepData = steps[step];
          const state = typeof stepData === 'string' ? stepData : stepData.state;
          const blockedReason = typeof stepData === 'object' ? stepData.blockedReason : undefined;
          const isActive = activeStep === step;
          const isBlocked = state === 'blocked';
          
          return (
            <div key={step} className="flex items-center">
              <div className="relative group">
                <button
                  onClick={() => !isBlocked && onStepClick?.(step)}
                  disabled={!onStepClick || isBlocked}
                  className={`
                    flex items-center gap-2 rounded-md px-3 py-1.5 text-sm transition
                    ${isActive 
                      ? 'bg-slate-900 text-white' 
                      : isBlocked
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }
                    ${onStepClick && !isBlocked ? 'cursor-pointer' : 'cursor-default'}
                  `}
                  title={blockedReason}
                >
                  <span className="font-medium">{stepLabels[step]}</span>
                  <WorkflowStepChip state={state} />
                </button>
                {blockedReason && (
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-10">
                    <div className="bg-slate-800 text-white text-xs rounded px-3 py-2 whitespace-nowrap shadow-lg">
                      <div className="font-medium mb-1">⚠️ Blocked</div>
                      <div>{blockedReason}</div>
                      <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-800"></div>
                    </div>
                  </div>
                )}
              </div>
              {index < stepOrder.length - 1 && (
                <span className="mx-2 text-slate-300">→</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Helper to derive step states from case workflows
export function getStepStatesFromCase(workflows: any): Record<WorkflowStep, StepState> {
  return {
    specimen_integrity: workflows?.specimenIntegrity 
      ? 'completed' 
      : 'not_started',
    screening: workflows?.screening 
      ? 'completed' 
      : workflows?.specimenIntegrity?.decision === 'ACCEPT'
        ? 'active'
        : 'not_started',
    anticoagulant: workflows?.anticoagulant
      ? 'completed'
      : workflows?.screening
        ? 'active'
        : 'not_started',
    dic: workflows?.dic
      ? 'completed'
      : workflows?.screening?.pattern === 'BOTH_PROLONGED'
        ? 'urgent'
        : 'not_started',
    hemorrhage: workflows?.hemorrhage
      ? 'completed'
      : 'not_started',
  };
}
