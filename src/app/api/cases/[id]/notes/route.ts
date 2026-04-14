// CHG-0093: Notes API - List and Create notes
// TKT-0093: Notes API routes - List/Create
import { NextRequest, NextResponse } from 'next/server';
import { withPrisma } from '@/lib/http/with-prisma';
import { NotesService } from '@/lib/services/notes-service';
import { createNoteSchema, listNotesSchema } from '@/lib/services/notes-service';

type RouteContext = {
  params: Promise<{ id: string }>;
};

export const GET = withPrisma(async (prisma, _request: NextRequest, context: RouteContext) => {
  const { id: caseId } = await context.params;

  const parsed = listNotesSchema.safeParse({});
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid parameters' }, { status: 400 });
  }

  const notesService = new NotesService(prisma);
  const result = await notesService.list(caseId, parsed.data);

  return NextResponse.json({ data: result.notes, total: result.total });
});

export const POST = withPrisma(async (prisma, request: NextRequest, context: RouteContext) => {
  const { id: caseId } = await context.params;

  const body = await request.json();
  const parsed = createNoteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid parameters' }, { status: 400 });
  }

  const notesService = new NotesService(prisma);
  const note = await notesService.create(caseId, parsed.data, 'system');

  return NextResponse.json({ data: note }, { status: 201 });
});
