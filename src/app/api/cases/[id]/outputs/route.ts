// CHG-0061: Traceability header added during drift remediation
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { withPrisma } from '@/lib/http/with-prisma';
import { CaseService } from '@/lib/services/case-service';

const outputsSchema = z.object({
  comments: z.array(z.string()),
  reportNote: z.string().optional(),
});

type RouteContext = {
  params: Promise<{ id: string }>;
};

export const PUT = withPrisma(async (prisma, request: NextRequest, context: RouteContext) => {
  const { id } = await context.params;
  const service = new CaseService(prisma);
  const body = outputsSchema.parse(await request.json());
  const updated = await service.updateStandardizedOutputs(id, body);
  return NextResponse.json({ data: updated });
});
