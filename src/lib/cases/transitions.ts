// CHG-0061: Traceability header added during drift remediation
export type CaseStatus = 'OPEN' | 'IN_PROGRESS' | 'ESCALATED' | 'CLOSED';
export type CaseUrgency = 'ROUTINE' | 'PRIORITY' | 'STAT';

const allowedTransitions: Record<CaseStatus, CaseStatus[]> = {
  OPEN: ['IN_PROGRESS', 'ESCALATED', 'CLOSED'],
  IN_PROGRESS: ['ESCALATED', 'CLOSED'],
  ESCALATED: ['CLOSED'],
  CLOSED: ['OPEN'],
};

export function canTransitionStatus(current: CaseStatus, next: CaseStatus) {
  return allowedTransitions[current].includes(next);
}

export function requiresOverrideRationale(current: CaseStatus, next: CaseStatus) {
  return current === 'CLOSED' && next === 'OPEN';
}

export function allowedUrgencyValues() {
  return ['ROUTINE', 'PRIORITY', 'STAT'] as CaseUrgency[];
}
