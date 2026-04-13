// CHG-0013: Tests for AuditService
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PrismaClient } from '@prisma/client';
import { AuditService } from './audit-service';

const createMockPrisma = () => ({
  case: {
    update: vi.fn(),
    findUnique: vi.fn(),
  },
});

describe('AuditService', () => {
  let prisma: ReturnType<typeof createMockPrisma>;
  let service: AuditService;

  beforeEach(() => {
    prisma = createMockPrisma();
    service = new AuditService(prisma as unknown as PrismaClient);
  });

  it('appends audit entry and returns updated trail', async () => {
    prisma.case.update.mockResolvedValue({ auditTrail: [{ id: '1' }] });
    const result = await service.append('case-1', { eventType: 'CASE_CREATED' });
    expect(result.auditTrail).toHaveLength(1);
    expect(prisma.case.update).toHaveBeenCalled();

    const updateArgument = prisma.case.update.mock.calls[0]?.[0] as {
      data: {
        auditTrail: {
          push: { id: string };
        };
      };
    };

    expect(updateArgument.data.auditTrail.push.id).toMatch(/^[a-f0-9]{24}$/);
  });

  it('lists audit entries in chronological order', async () => {
    prisma.case.findUnique.mockResolvedValue({
      auditTrail: [
        { id: '2', eventType: 'STATUS_CHANGED', createdAt: new Date('2024-01-02') },
        { id: '1', eventType: 'CASE_CREATED', createdAt: new Date('2024-01-01') },
      ],
    });

    const entries = await service.list('case-1');
    expect(entries[0]?.id).toBe('1');
    expect(entries[1]?.id).toBe('2');
  });
});
