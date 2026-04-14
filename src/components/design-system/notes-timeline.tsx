// TKT-0094: Notes Timeline UI Component
'use client';

import { cn } from '@/lib/utils';

export type NoteType = 'INTERPRETATION' | 'WORKFLOW' | 'COMMUNICATION' | 'ESCALATION';

export interface Note {
  id: string;
  caseId: string;
  type: NoteType;
  stakeholder: string;
  content: string;
  workflowContext?: string;
  isDraft: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

interface NotesTimelineProps {
  notes: Note[];
  onNoteClick?: (note: Note) => void;
  selectedNoteId?: string;
  filterType?: NoteType;
  onFilterChange?: (type: NoteType | 'ALL') => void;
  isLoading?: boolean;
}

const noteTypeConfig: Record<NoteType, { label: string; color: string; bg: string; border: string }> = {
  INTERPRETATION: {
    label: 'Interpretation',
    color: 'text-blue-700',
    bg: 'bg-blue-50',
    border: 'border-blue-200',
  },
  WORKFLOW: {
    label: 'Workflow',
    color: 'text-purple-700',
    bg: 'bg-purple-50',
    border: 'border-purple-200',
  },
  COMMUNICATION: {
    label: 'Communication',
    color: 'text-emerald-700',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
  },
  ESCALATION: {
    label: 'Escalation',
    color: 'text-rose-700',
    bg: 'bg-rose-50',
    border: 'border-rose-200',
  },
};

function NoteCard({ note, onClick, isSelected }: { note: Note; onClick?: () => void; isSelected?: boolean }) {
  const config = noteTypeConfig[note.type];
  
  return (
    <div
      onClick={onClick}
      className={cn(
        'relative border-l-4 pl-4 py-3 pr-4 rounded-r-lg cursor-pointer transition-colors',
        config.bg,
        config.border,
        'border-l-4',
        isSelected && 'ring-2 ring-offset-2 ring-slate-400',
        !isSelected && 'hover:bg-opacity-70'
      )}
    >
      {/* Type badge and draft indicator */}
      <div className="flex items-center justify-between mb-2">
        <span className={cn('text-xs font-medium px-2 py-0.5 rounded', config.bg, config.border, config.color)}>
          {config.label}
        </span>
        {note.isDraft && (
          <span className="text-xs font-medium text-amber-600 bg-amber-100 px-2 py-0.5 rounded">
            Draft
          </span>
        )}
      </div>

      {/* Content */}
      <p className="text-sm text-slate-700 whitespace-pre-wrap">{note.content}</p>

      {/* Metadata */}
      <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center gap-2">
          {note.workflowContext && (
            <span className="text-slate-400">{note.workflowContext}</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span>{note.stakeholder}</span>
          <span>•</span>
          <span>{new Date(note.createdAt).toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
}

export function NotesTimeline({
  notes,
  onNoteClick,
  selectedNoteId,
  filterType,
  onFilterChange,
  isLoading,
}: NotesTimelineProps) {
  const noteTypes: Array<NoteType | 'ALL'> = ['ALL', 'INTERPRETATION', 'WORKFLOW', 'COMMUNICATION', 'ESCALATION'];
  
  const filteredNotes = filterType 
    ? notes.filter((n) => n.type === filterType)
    : notes;

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 w-32 bg-slate-200 rounded" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 bg-slate-200 rounded-lg" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filter controls */}
      <div className="flex items-center gap-2 flex-wrap">
        {noteTypes.map((type) => {
          const isActive = type === (filterType || 'ALL');
          const count = type === 'ALL' 
            ? notes.length 
            : notes.filter((n) => n.type === type).length;
          
          if (count === 0 && type !== 'ALL') return null;
          
          const label = type === 'ALL' ? 'All' : noteTypeConfig[type as NoteType].label;
          
          return (
            <button
              key={type}
              onClick={() => onFilterChange?.(type)}
              className={cn(
                'px-3 py-1.5 text-xs font-medium rounded-full transition-colors',
                isActive 
                  ? 'bg-slate-900 text-white' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              )}
            >
              {label} ({count})
            </button>
          );
        })}
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-2 top-0 bottom-0 w-0.5 bg-slate-200" />
        
        {/* Notes */}
        <div className="space-y-3 pl-6">
          {filteredNotes.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <p className="text-sm">No notes yet</p>
              <p className="text-xs mt-1">Notes will appear here as they're added</p>
            </div>
          ) : (
            filteredNotes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                onClick={() => onNoteClick?.(note)}
                isSelected={selectedNoteId === note.id}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default NotesTimeline;
