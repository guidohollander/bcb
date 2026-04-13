// CHG-0012: API for screening workflow
import { NextRequest, NextResponse } from 'next/server';
import { withPrisma } from '../../../../lib/http/with-prisma';
import { CaseService } from '../../../../lib/services/case-service';
import { screeningRequestSchema } from '../../../../lib/workflows/dto';
import { WorkflowOrchestrator } from '../../../../lib/workflows/orchestrator';

export const POST = withPrisma(async (prisma, request: NextRequest) => {
  const { caseId, input } = screeningRequestSchema.parse(await request.json());
  const orchestrator = new WorkflowOrchestrator(new CaseService(prisma));
  const updated = await orchestrator.runScreening(caseId, input);
  return NextResponse.json({ data: updated });
});
