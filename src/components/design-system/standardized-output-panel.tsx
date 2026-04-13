'use client';

/**
 * StandardizedOutputPanel - Used on case detail and modules
 * Contains: template selector, token inputs if needed, rendered preview, save output, copy output, mark complete
 * This must be visually more important than raw JSON or internal technical fields.
 */

import { useState } from 'react';
import { StatusChip } from './status-chip';

interface Template {
  id: string;
  label: string;
  content: string;
  tokens?: string[];
}

interface StandardizedOutputPanelProps {
  templates: Template[];
  onSave: (output: { templateId: string; rendered: string; tokens?: Record<string, string> }) => void;
  onCopy: (text: string) => void;
  onMarkComplete?: () => void;
  initialOutput?: string;
}

export function StandardizedOutputPanel({
  templates,
  onSave,
  onCopy,
  onMarkComplete,
  initialOutput,
}: StandardizedOutputPanelProps) {
  const [selectedTemplateId, setSelectedTemplateId] = useState(templates[0]?.id ?? '');
  const [tokenValues, setTokenValues] = useState<Record<string, string>>({});
  const [isSaved, setIsSaved] = useState(false);

  const selectedTemplate = templates.find((t) => t.id === selectedTemplateId);

  const renderTemplate = (template: Template) => {
    let rendered = template.content;
    template.tokens?.forEach((token) => {
      rendered = rendered.replace(
        new RegExp(`{{${token}}}`, 'g'),
        tokenValues[token] || `[${token}]`
      );
    });
    return rendered;
  };

  const renderedOutput = selectedTemplate ? renderTemplate(selectedTemplate) : initialOutput || '';

  const handleSave = () => {
    if (selectedTemplate) {
      onSave({
        templateId: selectedTemplate.id,
        rendered: renderedOutput,
        tokens: selectedTemplate.tokens ? tokenValues : undefined,
      });
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
    }
  };

  const handleCopy = () => {
    onCopy(renderedOutput);
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-white">
      {/* Header */}
      <div className="border-b border-slate-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h3 className="font-semibold text-slate-900">Standardized Output</h3>
            <StatusChip variant="info" label="Clinical Documentation" showDot={false} />
          </div>
          {isSaved && <StatusChip variant="success" label="Saved" />}
        </div>
      </div>

      {/* Template Selector */}
      <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
        <label className="block text-sm font-medium text-slate-700">
          Template
          <select
            value={selectedTemplateId}
            onChange={(e) => setSelectedTemplateId(e.target.value)}
            className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
          >
            {templates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </label>

        {/* Token Inputs */}
        {selectedTemplate?.tokens && selectedTemplate.tokens.length > 0 && (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {selectedTemplate.tokens.map((token) => (
              <label key={token} className="block text-sm">
                <span className="text-slate-600">{token.replace(/_/g, ' ')}</span>
                <input
                  type="text"
                  value={tokenValues[token] || ''}
                  onChange={(e) =>
                    setTokenValues((prev) => ({ ...prev, [token]: e.target.value }))
                  }
                  placeholder={`Enter ${token.replace(/_/g, ' ')}`}
                  className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:border-sky-500 focus:outline-none"
                />
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Preview */}
      <div className="p-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Preview
        </p>
        <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
          <p className="whitespace-pre-wrap text-sm text-slate-800">{renderedOutput}</p>
        </div>
      </div>

      {/* Actions */}
      <div className="border-t border-slate-200 bg-slate-50 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleSave}
            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Save Output
          </button>
          <button
            onClick={handleCopy}
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-white"
          >
            Copy Output
          </button>
          {onMarkComplete && (
            <button
              onClick={onMarkComplete}
              className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
            >
              Mark Complete
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
