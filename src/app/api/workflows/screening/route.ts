// CHG-0012: API for screening workflow
import { NextRequest, NextResponse } from 'next/server';
import { withPrisma } from '../../../../lib/http/with-prisma';
import { CaseService } from '../../../../lib/services/case-service';
import { screeningRequestSchema } from '../../../../lib/workflows/dto';
import { WorkflowOrchestrator } from '../../../../lib/workflows/orchestrator';

export const POST = withPrisma(async (prisma, request: NextRequest) => {
  try {
    const body = await request.json();
    const { caseId, input } = screeningRequestSchema.parse(body);
    const orchestrator = new WorkflowOrchestrator(new CaseService(prisma), prisma);
    const updated = await orchestrator.runScreening(caseId, input);
    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error('Screening workflow error:', error);
    return NextResponse.json(
      { 
        error: 'Screening workflow failed', 
        details: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined
      },
      { status: 500 }
    );
  }
});
