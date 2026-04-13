// CHG-0074: Tests for workflow strip outcome summaries
import { describe, expect, it } from 'vitest';
import type { Case } from '@/domains/cases';
import { getWorkflowStepStateMap } from './workflow-navigation';

function buildCase(overrides: Partial<Case> = {}): Case {
  return {
    id: 'case-1',
    status: 'OPEN',
    urgency: 'ROUTINE',
    suggestedScenario: 'ABNORMAL_SCREENING',
    externalData: {
      patientId: 'PAT-001',
      mrn: 'MRN-001',
      anticoagulant: { type: 'NONE' },
      specimen: {
        collectionTime: new Date('2026-04-13T08:00:00.000Z'),
        tubeType: 'citrate',
        fillPercentage: 100,
        lineDraw: false,
        hemolysis: false,
        clotsObserved: false,
        highHematocritFlag: false,
        transportMinutes: 12,
      },
      assays: {},
      clinicalContext: {},
    },
    workflows: {},
    auditTrail: [],
    alerts: [],
    archived: false,
    ...overrides,
  };
}

describe('getWorkflowStepStateMap', () => {
  it('summarizes specimen and screening outcomes for completed steps', () => {
    const caseData = buildCase({
      workflows: {
        specimenIntegrity: {
          decision: 'ACCEPT',
          reasons: ['OK'],
          recommendations: [],
        },
        screening: {
          pattern: 'NORMAL',
          reflexActions: [],
          ttPrompt: false,
          antiXaPrompt: false,
          interpretation: 'No screen abnormality',
        },
      },
    });

    const steps = getWorkflowStepStateMap(caseData);

    expect(steps.specimen_integrity).toMatchObject({
      state: 'completed',
      detail: 'Decision: Accept',
    });
    expect(steps.screening).toMatchObject({
      state: 'completed',
      detail: 'Pattern: Normal',
    });
  });

  it('summarizes branch-specific outcomes when later workflows complete', () => {
    const caseData = buildCase({
      suggestedScenario: 'MAJOR_HEMORRHAGE',
      externalData: {
        patientId: 'PAT-001',
        mrn: 'MRN-001',
        anticoagulant: { type: 'UFH' },
        specimen: {
          collectionTime: new Date('2026-04-13T08:00:00.000Z'),
          tubeType: 'citrate',
          fillPercentage: 100,
          lineDraw: false,
          hemolysis: false,
          clotsObserved: false,
          highHematocritFlag: false,
          transportMinutes: 12,
        },
        assays: {},
        clinicalContext: {},
      },
      workflows: {
        anticoagulant: {
          exposureType: 'UFH',
          allowTesting: false,
          rationale: 'UFH present',
          requiredActions: ['Neutralize'],
        },
        dic: {
          eligibilityConfirmed: true,
          score: {
            plateletsComponent: 2,
            ptComponent: 2,
            fibrinMarkersComponent: 3,
            fibrinogenComponent: 1,
            total: 8,
          },
          interpretation: 'Compatible with overt DIC',
        },
        hemorrhage: {
          activatedAt: new Date('2026-04-13T08:10:00.000Z'),
          triggers: [],
          cadenceMinutes: 30,
          callLog: [],
        },
      },
    });

    const steps = getWorkflowStepStateMap(caseData);

    expect(steps.anticoagulant.detail).toBe('Outcome: Blocked');
    expect(steps.dic.detail).toBe('Score: 8');
    expect(steps.hemorrhage.detail).toBe('Cadence: 30 min');
  });
});
