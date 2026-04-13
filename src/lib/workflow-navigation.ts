// CHG-0074: Shared workflow navigation and applicability rules

import type { Case } from '@/domains/cases';

export type WorkflowRouteStep =
  | 'specimen_integrity'
  | 'screening'
  | 'anticoagulant'
  | 'dic'
  | 'hemorrhage';

export type WorkflowRouteState =
  | 'not_started'
  | 'active'
  | 'blocked'
  | 'completed'
  | 'urgent'
  | 'skipped';

export type WorkflowRouteInfo = {
  detail?: string;
  state: WorkflowRouteState;
  blockedReason?: string;
};

export type WorkflowNavigationEntry = {
  description: string;
  href: string;
  id: WorkflowRouteStep;
  label: string;
  state: WorkflowRouteState;
  statusReason?: string;
};

export const workflowStepOrder: WorkflowRouteStep[] = [
  'specimen_integrity',
  'screening',
  'anticoagulant',
  'dic',
  'hemorrhage',
];

export const workflowStepMeta: Record<WorkflowRouteStep, Omit<WorkflowNavigationEntry, 'state' | 'statusReason'>> = {
  specimen_integrity: {
    id: 'specimen_integrity',
    label: 'Specimen Integrity',
    description: 'Confirm specimen acceptability before interpretation',
    href: '/workflows/triage',
  },
  screening: {
    id: 'screening',
    label: 'Screening',
    description: 'Interpret PT/aPTT pattern and reflex prompts',
    href: '/workflows/screening',
  },
  anticoagulant: {
    id: 'anticoagulant',
    label: 'Anticoagulant',
    description: 'Assess drug interference before sensitive testing',
    href: '/workflows/anticoagulant',
  },
  dic: {
    id: 'dic',
    label: 'DIC',
    description: 'Score DIC only when clinical context supports it',
    href: '/workflows/dic',
  },
  hemorrhage: {
    id: 'hemorrhage',
    label: 'Hemorrhage',
    description: 'Run rapid support for major hemorrhage cases',
    href: '/workflows/major-hemorrhage',
  },
};

function hasActiveAnticoagulant(caseData: Case) {
  const exposureType = caseData.externalData?.anticoagulant?.type;
  return exposureType === 'UNKNOWN' || (exposureType && exposureType !== 'NONE');
}

function isDicRelevant(caseData: Case, screeningPattern?: string) {
  return (
    caseData.suggestedScenario === 'SUSPECTED_DIC'
    || Boolean(caseData.externalData?.clinicalContext?.dicRiskFactors)
    || screeningPattern === 'BOTH_PROLONGED'
  );
}

function isHemorrhageRelevant(caseData: Case) {
  return (
    caseData.suggestedScenario === 'MAJOR_HEMORRHAGE'
    || caseData.alerts?.some((alert) => alert.type === 'MAJOR_HEMORRHAGE')
  );
}

function formatEnumLabel(value?: string | null) {
  if (!value) {
    return null;
  }

  return value
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function getWorkflowOutcomeDetail(caseData: Case, stepId: WorkflowRouteStep): string | undefined {
  const workflows = caseData.workflows ?? {};

  switch (stepId) {
    case 'specimen_integrity': {
      const decision = formatEnumLabel(workflows.specimenIntegrity?.decision);
      return decision ? `Decision: ${decision}` : undefined;
    }
    case 'screening': {
      const pattern = formatEnumLabel(workflows.screening?.pattern);
      return pattern ? `Pattern: ${pattern}` : undefined;
    }
    case 'anticoagulant':
      if (!workflows.anticoagulant) {
        return undefined;
      }

      return workflows.anticoagulant.allowTesting ? 'Outcome: Proceed' : 'Outcome: Blocked';
    case 'dic':
      if (!workflows.dic) {
        return undefined;
      }

      return `Score: ${workflows.dic.score.total}`;
    case 'hemorrhage':
      if (!workflows.hemorrhage) {
        return undefined;
      }

      return workflows.hemorrhage.cadenceMinutes
        ? `Cadence: ${workflows.hemorrhage.cadenceMinutes} min`
        : 'Rapid mode active';
    default:
      return undefined;
  }
}

export function getWorkflowStepStateMap(caseData?: Case, activeStep?: WorkflowRouteStep): Record<WorkflowRouteStep, WorkflowRouteInfo> {
  if (!caseData) {
    return {
      specimen_integrity: { state: activeStep === 'specimen_integrity' ? 'active' : 'not_started' },
      screening: { state: activeStep === 'screening' ? 'active' : 'not_started' },
      anticoagulant: { state: activeStep === 'anticoagulant' ? 'active' : 'not_started' },
      dic: { state: activeStep === 'dic' ? 'active' : 'not_started' },
      hemorrhage: { state: activeStep === 'hemorrhage' ? 'active' : 'not_started' },
    };
  }

  const workflows = caseData.workflows ?? {};
  const specimenDecision = workflows.specimenIntegrity?.decision;
  const screeningPattern = workflows.screening?.pattern;
  const anticoagulantRelevant = hasActiveAnticoagulant(caseData) || caseData.suggestedScenario === 'ANTICOAGULANT_QUESTION';
  const dicRelevant = isDicRelevant(caseData, screeningPattern);
  const hemorrhageRelevant = isHemorrhageRelevant(caseData);

  let specimenIntegrity: WorkflowRouteInfo = { state: 'not_started' };
  if (workflows.specimenIntegrity) {
    specimenIntegrity = { state: 'completed', detail: getWorkflowOutcomeDetail(caseData, 'specimen_integrity') };
  } else if (activeStep === 'specimen_integrity') {
    specimenIntegrity = { state: 'active' };
  }

  let screening: WorkflowRouteInfo = { state: 'not_started' };
  if (workflows.screening) {
    screening = { state: 'completed', detail: getWorkflowOutcomeDetail(caseData, 'screening') };
  } else if (!workflows.specimenIntegrity) {
    screening = {
      state: activeStep === 'screening' ? 'active' : 'blocked',
      blockedReason: 'Complete specimen integrity review before screening interpretation.',
    };
  } else if (specimenDecision !== 'ACCEPT') {
    screening = {
      state: activeStep === 'screening' ? 'active' : 'blocked',
      blockedReason: 'Screening should wait until the specimen is accepted.',
    };
  } else if (activeStep === 'screening') {
    screening = { state: 'active' };
  }

  let anticoagulant: WorkflowRouteInfo = { state: 'not_started' };
  if (workflows.anticoagulant) {
    anticoagulant = { state: 'completed', detail: getWorkflowOutcomeDetail(caseData, 'anticoagulant') };
  } else if (!anticoagulantRelevant) {
    anticoagulant = {
      state: 'skipped',
      blockedReason: 'No anticoagulant question or documented exposure for this case.',
    };
  } else if (!workflows.screening) {
    anticoagulant = {
      state: activeStep === 'anticoagulant' ? 'active' : 'blocked',
      blockedReason: 'Review the screening pattern first, then assess anticoagulant interference if still relevant.',
    };
  } else if (activeStep === 'anticoagulant') {
    anticoagulant = { state: 'active' };
  }

  let dic: WorkflowRouteInfo = { state: 'not_started' };
  if (workflows.dic) {
    dic = { state: 'completed', detail: getWorkflowOutcomeDetail(caseData, 'dic') };
  } else if (!dicRelevant) {
    dic = {
      state: 'skipped',
      blockedReason: 'No DIC context is documented for this case.',
    };
  } else if (!workflows.screening && caseData.suggestedScenario !== 'SUSPECTED_DIC') {
    dic = {
      state: activeStep === 'dic' ? 'active' : 'blocked',
      blockedReason: 'Complete screening first unless this is already a suspected DIC presentation.',
    };
  } else if (activeStep === 'dic') {
    dic = { state: 'active' };
  } else if (caseData.suggestedScenario === 'SUSPECTED_DIC') {
    dic = { state: 'urgent' };
  }

  let hemorrhage: WorkflowRouteInfo = { state: 'not_started' };
  if (workflows.hemorrhage) {
    hemorrhage = { state: 'completed', detail: getWorkflowOutcomeDetail(caseData, 'hemorrhage') };
  } else if (!hemorrhageRelevant) {
    hemorrhage = {
      state: 'skipped',
      blockedReason: 'Major hemorrhage support is not required for this case.',
    };
  } else if (activeStep === 'hemorrhage') {
    hemorrhage = { state: 'active' };
  } else {
    hemorrhage = { state: 'urgent' };
  }

  return {
    specimen_integrity: specimenIntegrity,
    screening,
    anticoagulant,
    dic,
    hemorrhage,
  };
}

export function getWorkflowNavigation(caseData?: Case, activeStep?: WorkflowRouteStep): WorkflowNavigationEntry[] {
  const stepMap = getWorkflowStepStateMap(caseData, activeStep);

  return workflowStepOrder.map((stepId) => ({
    ...workflowStepMeta[stepId],
    state: stepMap[stepId].state,
    statusReason: stepMap[stepId].blockedReason,
  }));
}

export function getNextRelevantWorkflow(caseData?: Case, activeStep?: WorkflowRouteStep) {
  return getWorkflowNavigation(caseData, activeStep).find((entry) => (
    entry.state === 'active' || entry.state === 'urgent' || entry.state === 'not_started'
  ));
}
