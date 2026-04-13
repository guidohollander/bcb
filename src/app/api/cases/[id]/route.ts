// CHG-0011: Case detail endpoint
import { NextRequest, NextResponse } from 'next/server';
import { withPrisma } from '../../../../lib/http/with-prisma';
import { CaseService } from '../../../../lib/services/case-service';
import { updateCaseInputSchema } from '../../../../lib/services/case-validation';

type RouteContext = {
  params: Promise<{ id: string }>;
};

export const GET = withPrisma(async (prisma, request: NextRequest, context: RouteContext) => {
  const { id } = await context.params;
  const service = new CaseService(prisma);
  const record = await service.getCase(id);
  if (!record) {
    return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });
  }
  return NextResponse.json({ data: record });
});

export const PATCH = withPrisma(async (prisma, request: NextRequest, context: RouteContext) => {
  const { id } = await context.params;
  const service = new CaseService(prisma);
  const body = updateCaseInputSchema.parse(await request.json());
  const updated = await service.updateCase(id, body);
  return NextResponse.json({ data: updated });
});
