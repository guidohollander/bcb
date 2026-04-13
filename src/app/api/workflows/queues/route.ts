// Workflow Queue Aggregation API - TKT-0078
// Provides real workflow state queues for dashboard

import { NextRequest, NextResponse } from 'next/server';
import { getPrismaClient } from '@/lib/prisma';
import { getWorkflowStepStateMap } from '@/lib/workflow-navigation';
import type { Case } from '@/domains/cases';

// Type conversion helper to handle Prisma vs domain type differences
function convertPrismaCaseToDomain(prismaCase: any): Case {
  return {
    ...prismaCase,
    externalData: {
      ...prismaCase.externalData,
      encounterId: prismaCase.externalData.encounterId || undefined,
    },
  };
}

export async function GET(request: NextRequest) {
  try {
    // Get Prisma client
    const prisma = await getPrismaClient();

    // Get all open cases
    const cases = await prisma.case.findMany({
      where: {
        archived: false,
        status: { not: 'CLOSED' }
      },
      orderBy: [
        { urgency: 'desc' },
        { id: 'asc' }
      ]
    });

    // Aggregate cases by workflow state
    const workflowQueues = {
      specimen_review: [] as Case[],
      screening: [] as Case[],
      anticoagulant_blocked: [] as Case[],
      dic: [] as Case[],
      hemorrhage: [] as Case[],
      outputs: [] as Case[]
    };

    // Process each case to determine queue placement
    for (const prismaCase of cases) {
      const caseData = convertPrismaCaseToDomain(prismaCase);
      const workflowStates = getWorkflowStepStateMap(caseData);
      
      // Determine primary queue based on workflow state
      if (workflowStates.specimen_integrity.state === 'active' || 
          workflowStates.specimen_integrity.state === 'blocked') {
        workflowQueues.specimen_review.push(caseData);
      } else if (workflowStates.screening.state === 'active' || 
                 workflowStates.screening.state === 'blocked') {
        workflowQueues.screening.push(caseData);
      } else if (workflowStates.anticoagulant.state === 'blocked') {
        workflowQueues.anticoagulant_blocked.push(caseData);
      } else if (workflowStates.dic.state === 'active' || 
                 workflowStates.dic.state === 'urgent' ||
                 workflowStates.dic.state === 'blocked') {
        workflowQueues.dic.push(caseData);
      } else if (workflowStates.hemorrhage.state === 'active' || 
                 workflowStates.hemorrhage.state === 'urgent') {
        workflowQueues.hemorrhage.push(caseData);
      } else {
        // Case in outputs or completed workflows
        workflowQueues.outputs.push(caseData);
      }
    }

    // Sort queues by urgency and creation time
    Object.keys(workflowQueues).forEach(queue => {
      workflowQueues[queue as keyof typeof workflowQueues].sort((a, b) => {
        // First by urgency (STAT > PRIORITY > ROUTINE)
        const urgencyOrder = { STAT: 3, PRIORITY: 2, ROUTINE: 1 };
        const aUrgency = urgencyOrder[a.urgency as keyof typeof urgencyOrder] || 0;
        const bUrgency = urgencyOrder[b.urgency as keyof typeof urgencyOrder] || 0;
        
        if (aUrgency !== bUrgency) {
          return bUrgency - aUrgency;
        }
        
        // Then by creation time (older first)
        const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return aTime - bTime;
      });
    });

    // Return queue summary with case details
    const queueSummary = Object.entries(workflowQueues).map(([queueName, caseList]) => ({
      queue: queueName,
      count: caseList.length,
      cases: caseList.map(caseData => ({
        id: caseData.id,
        patientId: caseData.externalData.patientId,
        urgency: caseData.urgency,
        scenario: caseData.suggestedScenario,
        status: caseData.status,
        createdAt: caseData.createdAt,
        updatedAt: caseData.updatedAt,
        workflowState: getWorkflowStepStateMap(caseData)
      }))
    }));

    return NextResponse.json({
      data: queueSummary,
      summary: {
        totalCases: cases.length,
        queueCounts: Object.fromEntries(
          Object.entries(workflowQueues).map(([queue, caseList]) => [queue, caseList.length])
        )
      }
    });

  } catch (error) {
    console.error('Workflow queues API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
