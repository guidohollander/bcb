// CHG-0012: API for specimen integrity workflow
import { NextRequest, NextResponse } from 'next/server';
import { withPrisma } from '../../../../lib/http/with-prisma';
import { CaseService } from '../../../../lib/services/case-service';
import { specimenIntegrityRequestSchema } from '../../../../lib/workflows/dto';
import { WorkflowOrchestrator } from '../../../../lib/workflows/orchestrator';

export const POST = withPrisma(async (prisma, request: NextRequest) => {
  const { caseId, input } = specimenIntegrityRequestSchema.parse(await request.json());
  const orchestrator = new WorkflowOrchestrator(new CaseService(prisma), prisma);
  const outcome = await orchestrator.runSpecimenIntegrity(caseId, input);
  return NextResponse.json({ data: outcome });
});
