// CHG-0012: Workflow orchestrator that persists outputs
import { assessSpecimenIntegrity } from '@/lib/rules/specimen-integrity';
import { assessScreening } from '@/lib/rules/screening';
import { evaluateAnticoagulantInterference } from '@/lib/rules/anticoagulant';
import { calculateDicScore } from '@/lib/rules/dic-scoring';
import { assessMajorHemorrhage } from '@/lib/rules/major-hemorrhage';
import { createObjectIdString } from '@/lib/db/object-id';
import { CaseService } from '@/lib/services/case-service';

export class WorkflowOrchestrator {
  constructor(private readonly caseService: CaseService) {}

  async runSpecimenIntegrity(caseId: string, input: Parameters<typeof assessSpecimenIntegrity>[0]) {
    const result = assessSpecimenIntegrity(input);
    await this.caseService.recordWorkflowResult(caseId, 'specimenIntegrity', {
      decision: result.decision,
      reasons: result.reasons,
      recommendations: result.nextActions,
    });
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
