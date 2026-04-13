// CHG-0013: Audit trail endpoints
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { auditEntrySchema } from '@/domains/cases';
import { withPrisma } from '../../../../../lib/http/with-prisma';
import { AuditService } from '../../../../../lib/services/audit-service';

const appendAuditRequestSchema = z.object({
  eventType: z.enum([
    'CASE_CREATED',
    'WORKFLOW_COMPLETED',
    'STATUS_CHANGED',
    'OVERRIDE_ENTERED',
    'ALERT_ACKNOWLEDGED',
    'OUTPUT_GENERATED',
  ]),
  userId: z.string().min(1).optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

type RouteContext = {
  params: Promise<{ id: string }>;
};

export const GET = withPrisma(async (prisma, _request: NextRequest, context: RouteContext) => {
  const { id } = await context.params;
  const service = new AuditService(prisma);

  try {
    const entries = await service.list(id);
    return NextResponse.json({ data: entries });
  } catch {
    return NextResponse.json({ data: [] });
  }
});

export const POST = withPrisma(async (prisma, request: NextRequest, context: RouteContext) => {
  const { id } = await context.params;
  const service = new AuditService(prisma);
  const body = appendAuditRequestSchema.parse(await request.json());
  const updated = await service.append(id, body);

  const parsed = z.object({ auditTrail: z.array(auditEntrySchema) }).safeParse(updated);
  return NextResponse.json({ data: parsed.success ? parsed.data.auditTrail : [] }, { status: 201 });
});
