// CHG-00011: Case status update endpoint
import { NextRequest, NextResponse } from 'next/server';
import { withPrisma } from '../../../../../lib/http/with-prisma';
import { CaseService } from '../../../../../lib/services/case-service';
import { caseStatusSchema } from '../../../../../lib/services/case-validation';

type RouteContext = {
  params: Promise<{ id: string }>;
};

export const PATCH = withPrisma(async (prisma, request: NextRequest, context: RouteContext) => {
  const { id } = await context.params;
  const service = new CaseService(prisma);
  const body = caseStatusSchema.parse(await request.json());
  const updated = await service.updateCase(id, { status: body });
  return NextResponse.json({ data: updated });
});
