// CHG-0092: Notes service for clinical documentation\n// CHG-0092: Notes service for clinical documentation
// TKT-0093: Notes service with CRUD operations
import type { PrismaClient } from '@prisma/client';
import { z } from 'zod';

export const noteTypeEnum = z.enum(['INTERPRETATION', 'WORKFLOW', 'COMMUNICATION', 'ESCALATION']);

export const createNoteSchema = z.object({
  type: noteTypeEnum,
  stakeholder: z.string().min(1, 'Stakeholder is required'),
  content: z.string().min(1, 'Content is required').max(5000, 'Content too long'),
  workflowContext: z.string().optional(),
  isDraft: z.boolean().optional().default(false),
});

export const updateNoteSchema = z.object({
  type: noteTypeEnum.optional(),
  stakeholder: z.string().min(1).optional(),
  content: z.string().min(1).max(5000).optional(),
  workflowContext: z.string().optional(),
  isDraft: z.boolean().optional(),
});

export const listNotesSchema = z.object({
  type: noteTypeEnum.optional(),
  isDraft: z.boolean().optional(),
  limit: z.number().int().min(1).max(100).optional(),
  offset: z.number().int().min(0).optional(),
});

export type CreateNoteInput = z.infer<typeof createNoteSchema>;
export type UpdateNoteInput = z.infer<typeof updateNoteSchema>;
export type ListNotesInput = z.infer<typeof listNotesSchema>;

export class NotesService {
  constructor(private prisma: PrismaClient) {}

  async list(caseId: string, input: Partial<ListNotesInput> = {}) {
    const where: Record<string, unknown> = { caseId };
    if (input.type) where.type = input.type;
    if (input.isDraft !== undefined) where.isDraft = input.isDraft;

    const [notes, total] = await Promise.all([
      this.prisma.note.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: input.limit ?? 50,
        skip: input.offset ?? 0,
      }),
      this.prisma.note.count({ where }),
    ]);

    return { notes, total };
  }

  async get(id: string) {
    return this.prisma.note.findUnique({ where: { id } });
  }

  async create(caseId: string, input: CreateNoteInput, createdBy: string) {
    return this.prisma.note.create({
      data: { caseId, ...input, createdBy },
    });
  }

  async update(id: string, input: UpdateNoteInput) {
    return this.prisma.note.update({ where: { id }, data: input });
  }

  async delete(id: string) {
    await this.prisma.note.delete({ where: { id } });
    return { success: true };
  }
}
