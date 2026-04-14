// CHG-0093: Notes API - Get, Update, Delete note
// TKT-0093: Notes detail API routes - Get/Update/Delete
import { NextRequest, NextResponse } from 'next/server';
import { withPrisma } from '@/lib/http/with-prisma';
import { NotesService } from '@/lib/services/notes-service';
import { updateNoteSchema } from '@/lib/services/notes-service';

type RouteContext = {
  params: Promise<{ id: string; noteId: string }>;
};

export const GET = withPrisma(async (prisma, _request: NextRequest, context: RouteContext) => {
  const { noteId } = await context.params;

  const notesService = new NotesService(prisma);
  const note = await notesService.get(noteId);

  if (!note) {
    return NextResponse.json({ error: 'Note not found' }, { status: 404 });
  }

  return NextResponse.json({ data: note });
});

export const PUT = withPrisma(async (prisma, request: NextRequest, context: RouteContext) => {
  const { noteId } = await context.params;

  const body = await request.json();
  const parsed = updateNoteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid parameters' }, { status: 400 });
  }

  const notesService = new NotesService(prisma);
  const note = await notesService.update(noteId, parsed.data);

  return NextResponse.json({ data: note });
});

export const DELETE = withPrisma(async (prisma, _request: NextRequest, context: RouteContext) => {
  const { noteId } = await context.params;

  const notesService = new NotesService(prisma);
  await notesService.delete(noteId);

  return NextResponse.json({ success: true }, { status: 200 });
});
