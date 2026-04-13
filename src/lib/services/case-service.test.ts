// CHG-0011: Tests for CaseService
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PrismaClient } from '@prisma/client';
import { CaseService } from './case-service';
import { createCaseInputSchema } from './case-validation';

const createMockPrisma = () => ({
  case: {
    create: vi.fn(),
    findMany: vi.fn(),
    findUnique: vi.fn(),
    update: vi.fn(),
  },
});

describe('CaseService', () => {
  let prisma: ReturnType<typeof createMockPrisma>;
  let service: CaseService;

  beforeEach(() => {
    prisma = createMockPrisma();
    service = new CaseService(prisma as unknown as PrismaClient);
  });

  it('creates case after validation with initial audit entry', async () => {
    prisma.case.create.mockResolvedValue({ id: '1', auditTrail: [] });

    const input = createCaseInputSchema.parse({
      status: 'OPEN',
      urgency: 'PRIORITY',
      scenario: 'ABNORMAL_SCREENING',
      externalData: {
        patientId: '1',
        mrn: 'mrn',
        encounterId: 'enc-1',
        orderingProvider: 'Dr. Lab',
        anticoagulant: { type: 'NONE' },
        specimen: {
          collectionTime: new Date().toISOString(),
          tubeType: 'citrate',
          fillPercentage: 95,
          lineDraw: false,
          hemolysis: false,
          clotsObserved: false,
          highHematocritFlag: false,
          transportMinutes: 30,
        },
        assays: {},
        clinicalContext: {},
      },
    });

    const result = await service.createCase(input);

    expect(result).toEqual({ id: '1', auditTrail: [] });
    expect(prisma.case.create).toHaveBeenCalled();

    const createArgument = prisma.case.create.mock.calls[0]?.[0] as {
      data: {
        auditTrail: Array<{ id: string }>;
      };
    };

    expect(createArgument.data.auditTrail[0]?.id).toMatch(/^[a-f0-9]{24}$/);
  });
});
