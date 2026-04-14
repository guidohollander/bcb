// Design System - Clinical Coagulation Workflow Portal
// Shared components for consistent UI across all pages

export { StatusChip, UrgencyChip, CaseStatusChip, WorkflowStepChip } from './status-chip';
export type { StatusVariant } from './status-chip';

export { MetricStrip, CaseMetricsStrip } from './metric-strip';

export { PageHeader } from './page-header';

export { CaseContextBanner, CaseContextBannerFromCase } from './case-context-banner';

export { 
  WorkflowProgressStrip, 
  getStepStatesFromCase,
  type WorkflowStep,
  type StepState 
} from './workflow-progress-strip';

export { 
  ClinicalResultPanel,
  type ResultMode 
} from './clinical-result-panel';

export { StandardizedOutputPanel } from './standardized-output-panel';

export { TechnicalEvidenceAccordion } from './technical-evidence-accordion';

// TKT-0094: Notes Timeline component
export { NotesTimeline } from './notes-timeline';
export type { Note, NoteType } from './notes-timeline';

export { 
  ActionRail, 
  CaseDetailActionRail,
  type ActionType 
} from './action-rail';
