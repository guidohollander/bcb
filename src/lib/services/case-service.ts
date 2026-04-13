// CHG-0011: Case service interacting with Prisma
import type { Prisma, PrismaClient } from '@prisma/client';
import { auditEntrySchema } from '@/domains/cases';
import { createObjectIdString } from '@/lib/db/object-id';
import type { CreateCaseInput, UpdateCaseInput } from './case-validation';
import { createCaseInputSchema, updateCaseInputSchema } from './case-validation';

const normalizeAudit = (input: Partial<ReturnType<typeof auditEntrySchema['parse']>>) =>
  auditEntrySchema.parse({
    id: input.id ?? createObjectIdString(),
    eventType: input.eventType ?? 'CASE_CREATED',
    createdAt: input.createdAt ?? new Date(),
    userId: input.userId ?? undefined,
    metadata: input.metadata ?? {},
  });

type WorkflowKey = 'specimenIntegrity' | 'screening' | 'anticoagulant' | 'dic' | 'hemorrhage';

type WorkflowState = Record<WorkflowKey, Prisma.InputJsonValue | undefined>;

type InternalComputedState = Record<string, unknown>;

type StandardizedOutputsState = {
  comments: string[];
  reportNote?: string;
};

export class CaseService {
  constructor(private readonly prisma: PrismaClient) {}

  async createCase(input: CreateCaseInput) {
    const data = createCaseInputSchema.parse(input);
    const initialAudit = normalizeAudit({ eventType: 'CASE_CREATED' });
    return this.prisma.case.create({
      data: {
        ...data,
        archived: false,
        internalComputed: {
          flags: [],
        },
        workflows: {},
        auditTrail: [initialAudit as never],
        alerts: [],
      },
    });
  }

  async listCases() {
    return this.prisma.case.findMany({
      where: { archived: false },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getCase(id: string) {
    return this.prisma.case.findUnique({ where: { id } });
  }

  async updateCase(id: string, updates: UpdateCaseInput) {
    const data = updateCaseInputSchema.parse(updates);
    return this.prisma.case.update({ where: { id }, data });
  }

  async archiveCase(id: string) {
    const entry = normalizeAudit({ eventType: 'STATUS_CHANGED', metadata: { archived: true } });
    return this.prisma.case.update({
      where: { id },
      data: {
        archived: true,
        status: 'CLOSED',
        auditTrail: {
          push: entry as never,
        },
      },
    });
  }

  async recordWorkflowResult(
    caseId: string,
    workflowKey: WorkflowKey,
    result: Prisma.InputJsonValue,
    options?: {
      metadata?: Record<string, unknown>;
      internalComputed?: InternalComputedState;
      standardizedOutputs?: StandardizedOutputsState;
    },
  ) {
    const existing = await this.getCase(caseId);
    if (!existing) {
      throw new Error('CASE_NOT_FOUND');
    }

    const workflows = {
      ...((existing.workflows as WorkflowState | null) ?? {}),
      [workflowKey]: result,
    };

    const updateData: Prisma.CaseUpdateInput = {
      workflows: workflows as never,
      auditTrail: {
        push: normalizeAudit({
          eventType: 'WORKFLOW_COMPLETED',
          metadata: { workflowKey, ...options?.metadata },
        }) as never,
      },
    };

    if (options?.internalComputed) {
      updateData.internalComputed = options.internalComputed as never;
    }

    if (options?.standardizedOutputs) {
      updateData.standardizedOutputs = options.standardizedOutputs;
    }

    return this.prisma.case.update({
      where: { id: caseId },
      data: updateData,
    });
  }

  async updateStandardizedOutputs(caseId: string, outputs: StandardizedOutputsState) {
    const entry = normalizeAudit({
      eventType: 'OUTPUT_GENERATED',
      metadata: { comments: outputs.comments.length },
    });

    return this.prisma.case.update({
      where: { id: caseId },
      data: {
        standardizedOutputs: outputs,
        auditTrail: {
          push: entry as never,
        },
      },
    });
  }
}
