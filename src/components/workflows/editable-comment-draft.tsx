'use client';

import { useState, useEffect } from 'react';

type Stakeholder = 'physician' | 'internal_chemist' | 'clinical_team' | 'emergency_dept' | 'audit_trail';

interface WorkflowConfig {
  title: string;
  description: string;
  defaultStakeholder: Stakeholder;
  stakeholderOptions: Array<{ value: Stakeholder; label: string; description: string }>;
  borderColor: string;
  bgColor: string;
  accentColor: string;
}

const workflowConfigs: Record<'specimen' | 'screening' | 'anticoagulant' | 'dic' | 'hemorrhage', WorkflowConfig> = {
  specimen: {
    title: 'Specimen Quality Note',
    description: 'Document specimen integrity decision for internal review and audit.',
    defaultStakeholder: 'internal_chemist',
    stakeholderOptions: [
      { value: 'internal_chemist', label: 'Internal Chemist', description: 'Handover note for next shift' },
      { value: 'physician', label: 'Requesting Physician', description: 'Recollection request explanation' },
      { value: 'audit_trail', label: 'Audit Trail', description: 'Quality control documentation' },
    ],
    borderColor: 'border-amber-200',
    bgColor: 'bg-amber-50',
    accentColor: 'bg-amber-600',
  },
  screening: {
    title: 'Screening Interpretation',
    description: 'Clinical interpretation for physician report and reflex testing guidance.',
    defaultStakeholder: 'physician',
    stakeholderOptions: [
      { value: 'physician', label: 'Requesting Physician', description: 'LIS/EHR report comment' },
      { value: 'internal_chemist', label: 'Internal Chemist', description: 'Reflex testing rationale' },
      { value: 'clinical_team', label: 'Clinical Team', description: 'Consultation note' },
    ],
    borderColor: 'border-sky-200',
    bgColor: 'bg-sky-50',
    accentColor: 'bg-sky-600',
  },
  anticoagulant: {
    title: 'Anticoagulant Assessment',
    description: 'Testing feasibility and interference guidance for clinical interpretation.',
    defaultStakeholder: 'physician',
    stakeholderOptions: [
      { value: 'physician', label: 'Requesting Physician', description: 'Test limitation explanation' },
      { value: 'internal_chemist', label: 'Internal Chemist', description: 'Alternative testing strategy' },
      { value: 'clinical_team', label: 'Clinical Team', description: 'Timing recommendation' },
    ],
    borderColor: 'border-violet-200',
    bgColor: 'bg-violet-50',
    accentColor: 'bg-violet-600',
  },
  dic: {
    title: 'DIC Score Interpretation',
    description: 'Structured score with clinical context for physician review.',
    defaultStakeholder: 'physician',
    stakeholderOptions: [
      { value: 'physician', label: 'Requesting Physician', description: 'Score interpretation and trend' },
      { value: 'clinical_team', label: 'Clinical Team', description: 'Escalation recommendation' },
      { value: 'internal_chemist', label: 'Internal Chemist', description: 'Repeat testing guidance' },
    ],
    borderColor: 'border-indigo-200',
    bgColor: 'bg-indigo-50',
    accentColor: 'bg-indigo-600',
  },
  hemorrhage: {
    title: 'Major Hemorrhage Communication',
    description: 'Critical communication log for emergency response coordination.',
    defaultStakeholder: 'emergency_dept',
    stakeholderOptions: [
      { value: 'emergency_dept', label: 'Emergency Department', description: 'Rapid response status' },
      { value: 'clinical_team', label: 'Clinical Team', description: 'Coordination summary' },
      { value: 'audit_trail', label: 'Audit Trail', description: 'Event documentation' },
    ],
    borderColor: 'border-rose-200',
    bgColor: 'bg-rose-50',
    accentColor: 'bg-rose-600',
  },
};

interface EditableCommentDraftProps {
  initialDraft: string;
  caseId?: string;
  workflow: 'specimen' | 'screening' | 'anticoagulant' | 'dic' | 'hemorrhage';
  savedComment?: string;
  savedStakeholder?: Stakeholder;
  onSave?: (editedComment: string, stakeholder: Stakeholder) => void;
  onCopy?: (editedComment: string, stakeholder: Stakeholder) => void;
  maxLength?: number;
}

export function EditableCommentDraft({
  initialDraft,
  caseId,
  workflow,
  savedComment,
  savedStakeholder,
  onSave,
  onCopy,
  maxLength = 2000,
}: EditableCommentDraftProps) {
  const config = workflowConfigs[workflow];
  const [draft, setDraft] = useState(savedComment || initialDraft);
  const [stakeholder, setStakeholder] = useState<Stakeholder>(savedStakeholder || config.defaultStakeholder);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  useEffect(() => {
    setDraft(savedComment || initialDraft);
    setStakeholder(savedStakeholder || config.defaultStakeholder);
  }, [savedComment, initialDraft, savedStakeholder, config.defaultStakeholder]);

  const handleReset = () => {
    setDraft(initialDraft);
  };

  const handleCopy = async () => {
    const textToCopy = caseId ? `Case ${caseId}: ${draft}` : draft;
    
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      onCopy?.(draft, stakeholder);
      
      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  };

  const handleSave = async () => {
    if (!caseId) {
      setSaveMessage('Case ID required');
      return;
    }

    setSaving(true);
    setSaveMessage(null);

    try {
      const response = await fetch('/api/workflows/save-comment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caseId,
          workflow,
          comment: draft,
          stakeholder,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to save comment');
      }

      setSaveMessage('Saved to case');
      onSave?.(draft, stakeholder);

      setTimeout(() => {
        setSaveMessage(null);
      }, 3000);
    } catch (error) {
      console.error('Save error:', error);
      setSaveMessage('Save failed');
    } finally {
      setSaving(false);
    }
  };

  const remainingChars = maxLength - draft.length;
  const isOverLimit = remainingChars < 0;

  const selectedStakeholderOption = config.stakeholderOptions.find(opt => opt.value === stakeholder);

  return (
    <div className={`rounded-2xl border ${config.borderColor} ${config.bgColor} p-6 shadow-sm`}>
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-slate-950">{config.title}</h3>
        <p className="mt-1 text-sm text-slate-700">
          {config.description}
        </p>
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium text-slate-900" htmlFor={`stakeholder-${workflow}`}>
          Intended Audience
        </label>
        <select
          id={`stakeholder-${workflow}`}
          value={stakeholder}
          onChange={(e) => setStakeholder(e.target.value as Stakeholder)}
          className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950"
        >
          {config.stakeholderOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label} — {option.description}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-3">
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          className={`min-h-32 w-full rounded-xl border px-4 py-3 text-sm text-slate-950 focus:outline-none focus:ring-2 ${
            isOverLimit
              ? 'border-rose-300 bg-rose-50 focus:ring-rose-500'
              : 'border-slate-300 bg-slate-50 focus:ring-sky-500'
          }`}
          placeholder="Edit the interpretive comment..."
        />

        <div className="flex items-center justify-between text-xs">
          <span className={`font-medium ${isOverLimit ? 'text-rose-600' : 'text-slate-500'}`}>
            {remainingChars} characters remaining
          </span>
          {draft !== initialDraft && (
            <button
              type="button"
              onClick={handleReset}
              className="text-slate-600 hover:text-slate-900 underline"
            >
              Reset to auto-generated
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleCopy}
            disabled={isOverLimit}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
              copied
                ? 'bg-emerald-600 text-white'
                : isOverLimit
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                : `${config.accentColor} text-white hover:opacity-90`
            }`}
          >
            {copied ? (
              <>
                <svg className="inline-block mr-1.5 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Copied!
              </>
            ) : (
              <>
                <svg className="inline-block mr-1.5 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                Copy to Clipboard
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={isOverLimit || saving}
            className={`rounded-xl border px-4 py-2 text-sm font-medium transition ${
              isOverLimit || saving
                ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {saving ? 'Saving...' : 'Save to Case'}
          </button>

          {saveMessage && (
            <span className={`text-sm font-medium ${saveMessage.includes('failed') ? 'text-rose-600' : 'text-emerald-600'}`}>
              {saveMessage}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
