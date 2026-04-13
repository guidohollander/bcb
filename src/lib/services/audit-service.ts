// CHG-0013: Append-only audit trail service
import type { PrismaClient } from '@prisma/client';
import { auditEntrySchema } from '@/domains/cases';
import { createObjectIdString } from '@/lib/db/object-id';

type AuditEntry = ReturnType<typeof auditEntrySchema.parse>;

type AppendAuditInput = Partial<AuditEntry> & {
  eventType: AuditEntry['eventType'];
  metadata?: Record<string, unknown>;
};

const normalizeAuditEntry = (input: AppendAuditInput): AuditEntry =>
  auditEntrySchema.parse({
    id: input.id ?? createObjectIdString(),
    eventType: input.eventType,
    createdAt: input.createdAt ?? new Date(),
    userId: input.userId ?? undefined,
    metadata: input.metadata ?? {},
  });

export class AuditService {
  constructor(private readonly prisma: PrismaClient) {}

  async append(caseId: string, input: AppendAuditInput) {
    const entry = normalizeAuditEntry(input);
    // Prisma Mongo composite array typing is loose here; runtime behavior is correct.
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return this.prisma.case.update({
      where: { id: caseId },
      data: {
        auditTrail: {
          push: entry as never,
        },
      },
      select: { auditTrail: true },
    });
  }

  async list(caseId: string): Promise<AuditEntry[]> {
    const record = await this.prisma.case.findUnique({ where: { id: caseId }, select: { auditTrail: true } });
    const entries = ((record?.auditTrail ?? []) as AuditEntry[]).map((entry) => auditEntrySchema.parse(entry));
    return entries.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }
}
