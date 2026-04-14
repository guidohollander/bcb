// CHG-0012: API for major hemorrhage workflow
import { NextRequest, NextResponse } from 'next/server';
import { withPrisma } from '../../../../lib/http/with-prisma';
import { CaseService } from '../../../../lib/services/case-service';
import { majorHemorrhageRequestSchema } from '../../../../lib/workflows/dto';
import { WorkflowOrchestrator } from '../../../../lib/workflows/orchestrator';

export const POST = withPrisma(async (prisma, request: NextRequest) => {
  const { caseId, metrics, config } = majorHemorrhageRequestSchema.parse(await request.json());
  const orchestrator = new WorkflowOrchestrator(new CaseService(prisma), prisma);
  const updated = await orchestrator.runMajorHemorrhage(caseId, metrics, config);
  return NextResponse.json({ data: updated });
});
