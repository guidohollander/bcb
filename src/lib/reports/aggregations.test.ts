// CHG-0061: Traceability header added during drift remediation
import { describe, expect, it } from 'vitest';
import type { Case } from '@/domains/cases';
import { aggregateCriticalCallRunChart, aggregateSpecimenRejectionPareto } from './aggregations';

const baseCase: Case = {
  id: 'case-1',
  createdAt: new Date('2026-04-11T10:00:00.000Z'),
  updatedAt: new Date('2026-04-11T10:00:00.000Z'),
  status: 'OPEN',
  urgency: 'PRIORITY',
  suggestedScenario: 'ABNORMAL_SCREENING',
  externalData: {
    patientId: 'PAT-001',
    mrn: 'MRN-001',
    encounterId: 'ENC-001',
    orderingProvider: 'Dr. Alpha',
    anticoagulant: { type: 'NONE' },
    specimen: {
      collectionTime: new Date('2026-04-11T09:30:00.000Z'),
      tubeType: 'citrate',
      fillPercentage: 90,
      lineDraw: false,
      hemolysis: false,
      clotsObserved: false,
      highHematocritFlag: false,
      transportMinutes: 30,
    },
    assays: {},
    clinicalContext: {},
  },
  internalComputed: { flags: [] },
  workflows: {},
  auditTrail: [],
  alerts: [],
  archived: false,
};

describe('aggregateSpecimenRejectionPareto', () => {
  it('aggregates rejection reasons and cumulative percentages', () => {
    const records: Case[] = [
      {
        ...baseCase,
        id: 'case-1',
        workflows: {
          specimenIntegrity: {
            decision: 'RECOLLECT',
            reasons: ['INSUFFICIENT_FILL', 'CLOTS_PRESENT'],
            recommendations: ['Recollect'],
          },
        },
      },
      {
        ...baseCase,
        id: 'case-2',
        workflows: {
          specimenIntegrity: {
            decision: 'HOLD_REVIEW',
            reasons: ['INSUFFICIENT_FILL'],
            recommendations: ['Review'],
          },
        },
      },
    ];

    const result = aggregateSpecimenRejectionPareto(records);

    expect(result.totalRejectedCases).toBe(2);
    expect(result.items[0]?.reason).toBe('INSUFFICIENT_FILL');
    expect(result.items[0]?.count).toBe(2);
    expect(result.items[0]?.cumulativePercentage).toBeGreaterThan(0);
  });
});

describe('aggregateCriticalCallRunChart', () => {
  it('derives turnaround points from call-log audit entries', () => {
    const records: Case[] = [
      {
        ...baseCase,
        id: 'case-1',
        auditTrail: [
          {
            id: 'audit-1',
            eventType: 'OUTPUT_GENERATED',
            createdAt: new Date('2026-04-11T10:20:00.000Z'),
            metadata: {
              callLog: {
                timestamp: '2026-04-11T10:20:00.000Z',
                contact: 'Massive transfusion team',
                details: 'Escalation made',
              },
            },
          },
        ],
      },
    ];

    const result = aggregateCriticalCallRunChart(records);

    expect(result.points).toHaveLength(1);
    expect(result.points[0]?.turnaroundMinutes).toBe(20);
    expect(result.averageMinutes).toBe(20);
  });
});
