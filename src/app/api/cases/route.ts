// CHG-0011: Cases collection endpoint
import { NextRequest, NextResponse } from 'next/server';
import { withPrisma } from '../../../lib/http/with-prisma';
import { CaseService } from '../../../lib/services/case-service';
import { createCaseInputSchema } from '../../../lib/services/case-validation';

export const GET = withPrisma(async (prisma) => {
  const service = new CaseService(prisma);
  const cases = await service.listCases();
  return NextResponse.json({ data: cases });
});

export const POST = withPrisma(async (prisma, request: NextRequest) => {
  const service = new CaseService(prisma);
  const body = createCaseInputSchema.parse(await request.json());

  try {
    const created = await service.createCase(body);
    return NextResponse.json({ data: created }, { status: 201 });
  } catch (error) {
    const details = error instanceof Error ? { name: error.name, message: error.message } : { message: 'Unknown error' };
    return NextResponse.json({ error: 'CASE_CREATE_FAILED', details }, { status: 500 });
  }
});
