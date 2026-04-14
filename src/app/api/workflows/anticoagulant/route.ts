// CHG-0012: API for anticoagulant interference workflow
import { NextRequest, NextResponse } from 'next/server';
import { withPrisma } from '../../../../lib/http/with-prisma';
import { CaseService } from '../../../../lib/services/case-service';
import { WorkflowOrchestrator } from '../../../../lib/workflows/orchestrator';
import { anticoagulantRequestSchema } from '../../../../lib/workflows/dto';

export const POST = withPrisma(async (prisma, request: NextRequest) => {
  const payload = anticoagulantRequestSchema.parse(await request.json());
  const orchestrator = new WorkflowOrchestrator(new CaseService(prisma), prisma);
  const outcome = await orchestrator.runAnticoagulant(
    payload.caseId, 
    payload.context, 
    payload.gate
  );
  return NextResponse.json({ data: outcome });
});
