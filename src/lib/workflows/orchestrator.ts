// CHG-0012: Workflow orchestrator that persists outputs
// CHG-0095: Draft note auto-generation after workflow completion
import { assessSpecimenIntegrity } from '@/lib/rules/specimen-integrity';
import { assessScreening } from '@/lib/rules/screening';
import { evaluateAnticoagulantInterference } from '@/lib/rules/anticoagulant';
import { calculateDicScore } from '@/lib/rules/dic-scoring';
import { assessMajorHemorrhage } from '@/lib/rules/major-hemorrhage';
import { createObjectIdString } from '@/lib/db/object-id';
import { CaseService } from '@/lib/services/case-service';
import { NotesService } from '@/lib/services/notes-service';
import type { PrismaClient } from '@prisma/client';

// TKT-0095: Note type mapping for workflows
export type WorkflowType = 'specimenIntegrity' | 'screening' | 'anticoagulant' | 'dic' | 'hemorrhage';

function workflowToNoteType(workflow: WorkflowType): 'INTERPRETATION' | 'WORKFLOW' | 'COMMUNICATION' | 'ESCALATION' {
  const mapping: Record<WorkflowType, 'INTERPRETATION' | 'WORKFLOW' | 'COMMUNICATION' | 'ESCALATION'> = {
    specimenIntegrity: 'WORKFLOW',
    screening: 'INTERPRETATION',
    anticoagulant: 'WORKFLOW',
    dic: 'WORKFLOW',
    hemorrhage: 'COMMUNICATION',
  };
  return mapping[workflow];
}

function generateDraftNoteContent(workflow: WorkflowType, result: unknown): string {
  switch (workflow) {
    case 'screening': {
      const r = result as { pattern: string; reasons: string[]; confidence: string };
      return `Screening interpretation complete.\n\nPattern: ${r.pattern}\nConfidence: ${r.confidence}\n\nReasoning:\n${r.reasons.map((x: string) => `- ${x}`).join('\n')}`;
    }
    case 'specimenIntegrity': {
      const r = result as { decision: string; reasons: string[] };
      return `Specimen integrity evaluation complete.\n\nDecision: ${r.decision}\n\nReasoning:\n${r.reasons.map((x: string) => `- ${x}`).join('\n')}`;
    }
    case 'anticoagulant': {
      const r = result as { allow: boolean; rationale: string[] };
      return `Anticoagulant interference assessment complete.\n\nTesting allowed: ${r.allow ? 'Yes' : 'No'}\n\nRationale:\n${r.rationale.join('\n')}`;
    }
    case 'dic': {
      const r = result as { eligible: boolean; total: number; interpretation: string };
      return `DIC scoring complete.\n\nEligible: ${r.eligible}\nTotal score: ${r.total}\n\nInterpretation: ${r.interpretation}`;
    }
    case 'hemorrhage': {
      const r = result as { triggers: string[]; nextLabMinutes: number };
      return `Major hemorrhage support activated.\n\nTriggers: ${r.triggers.join(', ')}\nNext lab cadence: ${r.nextLabMinutes} minutes`;
    }
    default:
      return 'Workflow completed.';
  }
}

export class WorkflowOrchestrator {
  constructor(
    private readonly caseService: CaseService,
    private readonly prisma?: PrismaClient, // TKT-0095: For draft note creation
  ) {}

  // TKT-0095: Helper to create draft note after workflow completion
  private async createDraftNote(caseId: string, workflow: WorkflowType, result: unknown, userId = 'system') {
    if (!this.prisma) return;
    try {
      const notesService = new NotesService(this.prisma);
      await notesService.create(caseId, {
        type: workflowToNoteType(workflow),
        stakeholder: workflow,
        content: generateDraftNoteContent(workflow, result),
        workflowContext: workflow,
        isDraft: true,
      }, userId);
    } catch {
      // Silent fail - notes are enhancement, not critical path
    }
  }

  async runSpecimenIntegrity(caseId: string, input: Parameters<typeof assessSpecimenIntegrity>[0]) {
    const result = assessSpecimenIntegrity(input);
    await this.caseService.recordWorkflowResult(caseId, 'specimenIntegrity', {
      decision: result.decision,
      reasons: result.reasons,
      recommendations: result.nextActions,
    });
    // TKT-0095: Auto-create draft note
    await this.createDraftNote(caseId, 'specimenIntegrity', result);
    return result;
  }

  async runScreening(caseId: string, input: Parameters<typeof assessScreening>[0]) {
    const result = assessScreening(input);
    await this.caseService.recordWorkflowResult(caseId, 'screening', {
      pattern: result.pattern,
      reflexActions: result.prompts.map((prompt) => prompt.action),
      ttPrompt: result.prompts.some((prompt) => prompt.requires?.includes('TT')),
      antiXaPrompt: result.prompts.some((prompt) => prompt.requires?.includes('ANTI_XA')),
      interpretation: result.reasons.join(", "),
      // TKT-0090: Store confidence level
      confidenceLevel: result.confidence.toUpperCase(),
    });
    // TKT-0095: Auto-create draft note
    await this.createDraftNote(caseId, 'screening', result);
    return result;
  }

  async runAnticoagulant(
    caseId: string,
    context: Parameters<typeof evaluateAnticoagulantInterference>[0],
    gate: Parameters<typeof evaluateAnticoagulantInterference>[1],
  ) {
    const result = evaluateAnticoagulantInterference(context, gate);
    await this.caseService.recordWorkflowResult(caseId, 'anticoagulant', {
      exposureType: context.anticoagulant === 'DOAC' ? 'UNKNOWN' : context.anticoagulant,
      allowTesting: result.allow,
      rationale: result.rationale.join(', '),
      requiredActions: result.requiredActions,
    });
    // TKT-0095: Auto-create draft note
    await this.createDraftNote(caseId, 'anticoagulant', result);
    return result;
  }

  async runDic(caseId: string, input: Parameters<typeof calculateDicScore>[0]) {
    const result = calculateDicScore(input);
    await this.caseService.recordWorkflowResult(caseId, 'dic', {
      eligibilityConfirmed: result.eligible,
      score: {
        plateletsComponent: result.components.platelets,
        ptComponent: result.components.pt,
        fibrinMarkersComponent: result.components.fibrinMarkers,
        fibrinogenComponent: result.components.fibrinogen,
        total: result.total,
      },
      interpretation: result.interpretation,
    });
    // TKT-0095: Auto-create draft note
    await this.createDraftNote(caseId, 'dic', result);
    return result;
  }

  async runMajorHemorrhage(
    caseId: string,
    metrics: Parameters<typeof assessMajorHemorrhage>[0],
    config?: Parameters<typeof assessMajorHemorrhage>[1],
  ) {
    const result = assessMajorHemorrhage(metrics, config);
    await this.caseService.recordWorkflowResult(caseId, 'hemorrhage', {
      activatedAt: new Date(),
      triggers: result.triggers.map((trigger) => ({
        name: trigger,
        threshold: 1,
        unit: 'local',
        exceeded: true,
        timestamp: new Date(),
      })),
      cadenceMinutes: result.nextLabMinutes,
      callLog: [],
    });
    // TKT-0095: Auto-create draft note
    await this.createDraftNote(caseId, 'hemorrhage', result);
    return result;
  }

  async appendMajorHemorrhageCallLog(
    caseId: string,
    entry: {
      timestamp: Date;
      contact: string;
      details: string;
      outcome?: string;
    },
  ) {
    const existing = await this.caseService.getCase(caseId);
    if (!existing) {
      throw new Error('CASE_NOT_FOUND');
    }

    const hemorrhageState = existing.workflows?.hemorrhage;
    if (!hemorrhageState) {
      throw new Error('HEMORRHAGE_WORKFLOW_NOT_ACTIVE');
    }

    const currentLog = Array.isArray(hemorrhageState.callLog) ? hemorrhageState.callLog : [];

    await this.caseService.recordWorkflowResult(caseId, 'hemorrhage', {
      ...hemorrhageState,
      callLog: [...currentLog, entry],
    });

    return {
      id: createObjectIdString(),
      ...entry,
    };
  }
}
