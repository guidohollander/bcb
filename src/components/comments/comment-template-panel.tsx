'use client';

// CHG-0061: Traceability header added during drift remediation

import { useMemo, useState } from 'react';
import { getTemplatesForWorkflow, renderCommentTemplate, type CommentTemplate } from '@/lib/comments/templates';

type WorkflowKind = CommentTemplate['workflow'];

function tokenNames(template: CommentTemplate) {
  return template.requiredTokens;
}

export function CommentTemplatePanel({ workflow }: { workflow: WorkflowKind }) {
  const templates = useMemo(() => getTemplatesForWorkflow(workflow), [workflow]);
  const [selectedTemplateId, setSelectedTemplateId] = useState(templates[0]?.id ?? '');
  const [tokens, setTokens] = useState<Record<string, string>>({});
  const [rendered, setRendered] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const selectedTemplate = templates.find((template) => template.id === selectedTemplateId);

  const updateToken = (name: string, value: string) => {
    setTokens((previous) => ({ ...previous, [name]: value }));
    setError(null);
  };

  const renderTemplate = () => {
    if (!selectedTemplate) {
      setError('No template selected');
      return;
    }

    try {
      setRendered(renderCommentTemplate(selectedTemplate, tokens));
      setError(null);
    } catch (renderError) {
      setRendered('');
      setError(renderError instanceof Error ? renderError.message : 'Unable to render template');
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-950">Standardized interpretive comments</h2>
      <p className="mt-2 text-sm text-slate-600">Select a template and provide required token values to render a standardized comment.</p>

      <label className="mt-4 block text-sm font-medium text-slate-700" htmlFor={`template-${workflow}`}>
        Template
        <select
          id={`template-${workflow}`}
          value={selectedTemplateId}
          onChange={(event) => {
            setSelectedTemplateId(event.target.value);
            setRendered('');
            setError(null);
          }}
          className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950"
        >
          {templates.map((template) => (
            <option key={template.id} value={template.id}>
              {template.label}
            </option>
          ))}
        </select>
      </label>

      {selectedTemplate ? (
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {tokenNames(selectedTemplate).map((token) => (
            <label key={token} className="block text-sm font-medium text-slate-700" htmlFor={`${workflow}-${token}`}>
              {token}
              <input
                id={`${workflow}-${token}`}
                value={tokens[token] ?? ''}
                onChange={(event) => updateToken(token, event.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-950"
              />
            </label>
          ))}
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" onClick={renderTemplate} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700">
          Render comment
        </button>
        {error ? <p className="text-sm text-rose-700">{error}</p> : null}
      </div>

      <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
        <p className="font-medium text-slate-900">Rendered output</p>
        <p className="mt-2">{rendered || 'No comment rendered yet.'}</p>
      </div>
    </section>
  );
}
