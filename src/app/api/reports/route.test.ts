// Test for Reports API route
// Exposes validation errors that cause "Reports unavailable"

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { caseSchema } from '@/domains/cases';

// Mock Prisma
const mockPrisma = {
  case: {
    findMany: vi.fn(),
  },
};

// Import the route handler
import { GET } from './route';

describe('Reports API Route', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should handle Prisma OverrideDecision via preprocessing', () => {
    // Prisma OverrideDecision has: { userId, rationale, createdAt }
    // Zod schema expects: { enabled, rationale, verifiedBy?, verifiedAt? }
    // The preprocessing logic converts between them
    const prismaOverrideDecision = {
      userId: 'user-123',
      rationale: 'Test rationale',
      createdAt: new Date(),
    };

    const parseResult = caseSchema.safeParse({
      id: 'test-1',
      status: 'OPEN',
      urgency: 'ROUTINE',
      scenario: 'ABNORMAL_SCREENING',
      externalData: {
        patientId: 'P001',
        mrn: 'MRN001',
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
      workflows: {
        specimenIntegrity: {
          decision: 'ACCEPT',
          reasons: ['CLOTS_OBSERVED'],
          recommendations: ['Recollect'],
          override: prismaOverrideDecision,
        },
      },
      auditTrail: [],
    });

    // Preprocessing converts the Prisma format to Zod format
    expect(parseResult.success).toBe(true);
    if (parseResult.success) {
      expect(parseResult.data.workflows?.specimenIntegrity?.override).toBeDefined();
    }
  });

  it('should validate a case without override correctly', () => {
    const parseResult = caseSchema.safeParse({
      id: 'test-2',
      status: 'OPEN',
      urgency: 'ROUTINE',
      scenario: 'ABNORMAL_SCREENING',
      externalData: {
        patientId: 'P002',
        mrn: 'MRN002',
        anticoagulant: { type: 'NONE' },
        specimen: {
          collectionTime: new Date(),
          tubeType: 'BLUE_TOP',
          fillPercentage: 90,
          transportMinutes: 30,
        },
        assays: {
          dDimer: {
            value: 500,
            unit: 'FEU',
          },
        },
        clinicalContext: {},
      },
      workflows: {
        specimenIntegrity: {
          decision: 'ACCEPT',
          reasons: ['VALID'],
          recommendations: [],
          // No override
        },
      },
      auditTrail: [
        {
          id: 'audit-1',
          eventType: 'CASE_CREATED',
          createdAt: new Date(),
          metadata: {},
        },
      ],
    });

    if (!parseResult.success) {
      console.log('Validation errors for clean case:', parseResult.error.issues);
    }

    expect(parseResult.success).toBe(true);
  });

  it('should check AuditEntry id format compatibility', () => {
    // Prisma AuditEntry uses @db.ObjectId for id
    // This could be an ObjectId string like "507f1f77bcf86cd799439011"
    const auditEntry = {
      id: '507f1f77bcf86cd799439011', // ObjectId format
      eventType: 'CASE_CREATED',
      createdAt: new Date(),
      metadata: {},
    };

    const parseResult = caseSchema.safeParse({
      id: 'test-3',
      status: 'OPEN',
      urgency: 'ROUTINE',
      scenario: 'ABNORMAL_SCREENING',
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
      auditTrail: [auditEntry],
    });

    expect(parseResult.success).toBe(true);
  });
});
