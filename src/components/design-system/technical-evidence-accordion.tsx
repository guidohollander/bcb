'use client';

/**
 * TechnicalEvidenceAccordion - Collapsed by default
 * Contains optional technical sections:
 * - raw assay payload
 * - clinical context JSON
 * - internal computed fields
 * - raw workflow outputs
 * This is supporting evidence only, not primary content.
 */

import { useState } from 'react';

interface EvidenceSection {
  id: string;
  label: string;
  content: unknown;
}

interface TechnicalEvidenceAccordionProps {
  sections: EvidenceSection[];
  defaultExpanded?: string[];
}

function JsonBlock({ value }: { value: unknown }) {
  return (
    <pre className="overflow-x-auto rounded-md bg-slate-950 p-3 text-xs leading-relaxed text-slate-100">
      {JSON.stringify(value, null, 2)}
    </pre>
  );
}

export function TechnicalEvidenceAccordion({
  sections,
  defaultExpanded = [],
}: TechnicalEvidenceAccordionProps) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set(defaultExpanded));

  const toggleSection = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const expandAll = () => setExpanded(new Set(sections.map((s) => s.id)));
  const collapseAll = () => setExpanded(new Set());

  if (sections.length === 0) {
    return null;
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2">
        <div className="flex items-center gap-2">
          <svg 
            className="h-4 w-4 text-slate-500" 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
          </svg>
          <span className="text-sm font-medium text-slate-600">Technical Evidence</span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={expandAll}
            className="text-xs text-slate-500 hover:text-slate-700"
          >
            Expand all
          </button>
          <span className="text-slate-300">|</span>
          <button
            onClick={collapseAll}
            className="text-xs text-slate-500 hover:text-slate-700"
          >
            Collapse all
          </button>
        </div>
      </div>

      {/* Accordion Items */}
      <div className="divide-y divide-slate-200">
        {sections.map((section) => {
          const isExpanded = expanded.has(section.id);
          
          return (
            <div key={section.id}>
              <button
                onClick={() => toggleSection(section.id)}
                className="flex w-full items-center justify-between px-4 py-2 text-left hover:bg-slate-100"
              >
                <span className="text-sm font-medium text-slate-700">{section.label}</span>
                <svg
                  className={`h-4 w-4 text-slate-500 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {isExpanded && (
                <div className="border-t border-slate-200 px-4 py-3">
                  <JsonBlock value={section.content} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
