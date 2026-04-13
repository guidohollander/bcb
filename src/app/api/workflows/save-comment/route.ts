import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { withPrisma } from '@/lib/http/with-prisma';

const saveCommentSchema = z.object({
  caseId: z.string().min(1),
  workflow: z.enum(['specimen', 'screening', 'anticoagulant', 'dic', 'hemorrhage']),
  comment: z.string(),
  stakeholder: z.string().optional(),
});

// Map API workflow names to Prisma schema field names
const workflowFieldMap: Record<string, string> = {
  specimen: 'specimenIntegrity',
  screening: 'screening',
  anticoagulant: 'anticoagulant',
  dic: 'dic',
  hemorrhage: 'hemorrhage',
};

export const POST = withPrisma(async (prisma, request: NextRequest) => {
  try {
    const body = await request.json();
    const { caseId, workflow, comment, stakeholder } = saveCommentSchema.parse(body);

    const workflowField = workflowFieldMap[workflow];
    if (!workflowField) {
      return NextResponse.json({ error: 'Invalid workflow' }, { status: 400 });
    }

    // Fetch current case to merge with existing workflow data
    const currentCase = await prisma.case.findUnique({
      where: { id: caseId },
      select: { workflows: true },
    });

    if (!currentCase) {
      return NextResponse.json({ error: 'Case not found' }, { status: 404 });
    }

    // Build the updated workflows object
    const updatedWorkflows = {
      ...currentCase.workflows,
      [workflowField]: {
        ...(currentCase.workflows?.[workflowField as keyof typeof currentCase.workflows] || {}),
        interpretiveComment: comment,
        commentStakeholder: stakeholder,
      },
    };

    const updatedCase = await prisma.case.update({
      where: { id: caseId },
      data: {
        workflows: {
          set: updatedWorkflows,
        },
      },
    });

    return NextResponse.json({ success: true, data: updatedCase });
  } catch (error) {
    console.error('Save comment error:', error);
    return NextResponse.json(
      {
        error: 'Failed to save comment',
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
});
