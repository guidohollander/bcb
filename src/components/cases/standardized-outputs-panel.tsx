'use client';

// CHG-0061: Traceability header added during drift remediation

import { useState } from 'react';
import { useFeedback } from '@/components/providers/feedback-provider';

type StandardizedOutputs = {
  comments: string[];
  reportNote?: string | null;
};

export function StandardizedOutputsPanel({
  caseId,
  outputs,
}: {
  caseId: string;
  outputs?: StandardizedOutputs | null;
}) {
  const { addToast } = useFeedback();
  const [comments, setComments] = useState((outputs?.comments ?? []).join('\n'));
  const [reportNote, setReportNote] = useState(outputs?.reportNote ?? '');

  const save = async () => {
    const nextOutputs = {
      comments: comments
        .split('\n')
        .map((item) => item.trim())
        .filter(Boolean),
      reportNote: reportNote.trim() || undefined,
    };

    const response = await fetch(`/api/cases/${caseId}/outputs`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(nextOutputs),
    });

    if (!response.ok) {
      addToast({
        title: 'Unable to save outputs',
        description: `Status ${response.status}`,
        tone: 'error',
      });
      return;
    }

    addToast({
      title: 'Outputs saved',
      description: 'Standardized comments were stored on the case.',
      tone: 'success',
    });
  };

  const copy = async () => {
    const text = [comments.trim(), reportNote.trim()].filter(Boolean).join('\n\n');
    await navigator.clipboard.writeText(text);
    addToast({
      title: 'Copied to clipboard',
      description: 'Standardized outputs copied.',
      tone: 'success',
    });
  };

  const printOutputs = () => {
    window.print();
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm print:border-0 print:shadow-none">
      <h2 className="text-xl font-semibold text-slate-950">Standardized outputs editor</h2>
      <label className="mt-4 block text-sm font-medium text-slate-700" htmlFor="outputs-comments">
        Comments
        <textarea
          id="outputs-comments"
          value={comments}
          onChange={(event) => setComments(event.target.value)}
          className="mt-2 min-h-32 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-950"
        />
      </label>
      <label className="mt-4 block text-sm font-medium text-slate-700" htmlFor="outputs-report-note">
        Report note
        <textarea
          id="outputs-report-note"
          value={reportNote}
          onChange={(event) => setReportNote(event.target.value)}
          className="mt-2 min-h-24 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-950"
        />
      </label>
      <div className="mt-4 flex flex-wrap gap-3 print:hidden">
        <button type="button" onClick={save} className="rounded-xl bg-sky-700 px-4 py-2 text-sm font-medium text-white">
          Save outputs
        </button>
        <button type="button" onClick={copy} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700">
          Copy outputs
        </button>
        <button type="button" onClick={printOutputs} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700">
          Print view
        </button>
      </div>
    </section>
  );
}
