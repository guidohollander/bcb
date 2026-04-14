// CHG-0012: API for DIC workflow
import { NextRequest, NextResponse } from 'next/server';
import { withPrisma } from '../../../../lib/http/with-prisma';
import { CaseService } from '../../../../lib/services/case-service';
import { dicRequestSchema } from '../../../../lib/workflows/dto';
import { WorkflowOrchestrator } from '../../../../lib/workflows/orchestrator';

export const POST = withPrisma(async (prisma, request: NextRequest) => {
  const { caseId, input } = dicRequestSchema.parse(await request.json());
  const orchestrator = new WorkflowOrchestrator(new CaseService(prisma), prisma);
  const updated = await orchestrator.runDic(caseId, input);
  return NextResponse.json({ data: updated });
});
