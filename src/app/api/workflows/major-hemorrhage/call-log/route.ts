// CHG-0061: Traceability header added during drift remediation
import { NextRequest, NextResponse } from 'next/server';
import { withPrisma } from '../../../../../lib/http/with-prisma';
import { CaseService } from '../../../../../lib/services/case-service';
import { majorHemorrhageCallLogRequestSchema } from '../../../../../lib/workflows/dto';
import { WorkflowOrchestrator } from '../../../../../lib/workflows/orchestrator';

export const POST = withPrisma(async (prisma, request: NextRequest) => {
  const { caseId, entry } = majorHemorrhageCallLogRequestSchema.parse(await request.json());
  const orchestrator = new WorkflowOrchestrator(new CaseService(prisma), prisma);
  const created = await orchestrator.appendMajorHemorrhageCallLog(caseId, entry);
  return NextResponse.json({ data: created }, { status: 201 });
});
