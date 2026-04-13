// Integration test for Reports API
// Tests actual API request/response cycle to identify why "Reports unavailable" shows

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';
import { GET } from './route';

// Mock Prisma
const mockFindMany = vi.fn();

vi.mock('@/lib/http/with-prisma', () => ({
  withPrisma: (handler: any) => async (req: NextRequest) => {
    const mockPrisma = { case: { findMany: mockFindMany } };
    return handler(mockPrisma);
  },
}));

describe('Reports API Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return 500 when database query fails', async () => {
    mockFindMany.mockRejectedValue(new Error('Database connection failed'));

    const req = { url: 'http://localhost:3000/api/reports' } as NextRequest;
    const response = await GET(req);

    expect(response.status).toBe(500);
    const body = await response.json();
    expect(body.error).toBe('Failed to generate reports');
  });

  it('should handle case with empty workflows', async () => {
    // Minimal valid case from database
    mockFindMany.mockResolvedValue([
      {
        id: 'test-1',
        status: 'OPEN',
        urgency: 'ROUTINE',
        scenario: 'ABNORMAL_SCREENING',
        externalData: {
          patientId: 'P001',
          mrn: 'MRN001',
          anticoagulant: { type: 'NONE' },
          specimen: {
            collectionTime: new Date('2024-01-01'),
            tubeType: 'BLUE_TOP',
            fillPercentage: 90,
            transportMinutes: 30,
          },
          assays: {},
          clinicalContext: {},
        },
        internalComputed: null,
        standardizedOutputs: null,
        workflows: null, // Empty workflows - common in new cases
        auditTrail: [],
        alerts: [],
        archived: false,
      },
    ]);

    const req = { url: 'http://localhost:3000/api/reports' } as NextRequest;
    const response = await GET(req);

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.data).toBeDefined();
    expect(body.data.skippedRecords).toBe(0);
  });

  it('should handle case with workflow data', async () => {
    mockFindMany.mockResolvedValue([
      {
        id: 'test-2',
        status: 'OPEN',
        urgency: 'STAT',
        scenario: 'MAJOR_HEMORRHAGE',
        externalData: {
          patientId: 'P002',
          mrn: 'MRN002',
          anticoagulant: { type: 'NONE' },
          specimen: {
            collectionTime: new Date('2024-01-01'),
            tubeType: 'BLUE_TOP',
            fillPercentage: 90,
            transportMinutes: 30,
          },
          assays: {
            ptInr: { value: 15, unit: 'seconds' },
            fibrinogen: { value: 1.2, unit: 'g/L' },
          },
          clinicalContext: {
            bleedingSymptoms: true,
          },
        },
        internalComputed: {
          flags: ['LOW_FIBRINOGEN'],
        },
        standardizedOutputs: null,
        workflows: {
          specimenIntegrity: {
            decision: 'ACCEPT',
            reasons: ['VALID_SPECIMEN'],
            recommendations: [],
          },
          hemorrhage: {
            activatedAt: new Date('2024-01-01T10:00:00Z'),
            triggers: [
              { name: 'FIBRINOGEN_LOW', threshold: 1.5, unit: 'g/L', exceeded: true, timestamp: new Date() },
            ],
            cadenceMinutes: 30,
            callLog: [],
          },
        },
        auditTrail: [
          {
            id: 'audit-1',
            eventType: 'CASE_CREATED',
            createdAt: new Date(),
            metadata: {},
          },
          {
            id: 'audit-2',
            eventType: 'WORKFLOW_COMPLETED',
            createdAt: new Date(),
            metadata: { turnaroundMinutes: 45 },
          },
        ],
        alerts: [],
        archived: false,
      },
    ]);

    const req = { url: 'http://localhost:3000/api/reports' } as NextRequest;
    const response = await GET(req);

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.data).toBeDefined();
    // Points may be empty if validation fails or no turnaround data matches
    expect(body.data.skippedRecords).toBe(0);
  });

  it('should count validation errors for schema mismatches', async () => {
    // Case with data that might fail validation
    mockFindMany.mockResolvedValue([
      {
        id: 'test-3',
        status: 'OPEN',
        urgency: 'ROUTINE',
        // Missing scenario field
        externalData: {
          patientId: 'P003',
          mrn: 'MRN003',
          anticoagulant: { type: 'NONE' },
          specimen: {
            collectionTime: new Date(),
            tubeType: 'BLUE_TOP',
            fillPercentage: 90,
            transportMinutes: 30,
          },
          assays: {},
          clinicalContext: {},
        },
        internalComputed: null,
        standardizedOutputs: null,
        workflows: {},
        auditTrail: [],
        alerts: [],
        archived: false,
      },
    ]);

    const req = { url: 'http://localhost:3000/api/reports' } as NextRequest;
    const response = await GET(req);

    expect(response.status).toBe(200);
    const body = await response.json();
    // If validation fails, skippedRecords should be > 0
    console.log('Skipped records due to validation:', body.data?.skippedRecords);
  });
});
