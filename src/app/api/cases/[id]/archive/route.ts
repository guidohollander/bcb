// CHG-00011: Archive case endpoint
import { NextResponse } from 'next/server';
import { withPrisma } from '../../../../../lib/http/with-prisma';
import { CaseService } from '../../../../../lib/services/case-service';

type RouteContext = {
  params: Promise<{ id: string }>;
};

export const POST = withPrisma(async (prisma, _request, context: RouteContext) => {
  const { id } = await context.params;
  const service = new CaseService(prisma);
  const archived = await service.archiveCase(id);
  return NextResponse.json({ data: archived });
});
