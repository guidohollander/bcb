'use client';

/**
 * ClinicalResultPanel - The most important shared component
 * All workflow outcomes must use this component.
 * 
 * Structure:
 * - HeaderRow: status chip, result title, case id, timestamp, confidence level
 * - LeftColumn: rationale, evidence / reasons
 * - RightColumn: required actions, next actions, downstream workflow availability
 * - FooterRow: standardized comment preview, save to case, copy, escalate / continue
 * 
 * Allowed result modes: neutral, warning, blocked, critical, success
 * Allowed confidence levels: high, moderate, low
 */

import { ReactNode, useState } from 'react';
import { StatusChip, StatusVariant } from './status-chip';

export type ResultMode = 'neutral' | 'warning' | 'blocked' | 'critical' | 'success';
export type ConfidenceLevel = 'high' | 'moderate' | 'low';

const modeStyles: Record<ResultMode, { border: string; bg: string; title: string }> = {
  neutral: { 
    border: 'border-slate-200', 
    bg: 'bg-white', 
    title: 'text-slate-900' 
  },
  warning: { 
    border: 'border-amber-200', 
    bg: 'bg-amber-50/30', 
    title: 'text-amber-900' 
  },
  blocked: { 
    border: 'border-slate-300', 
    bg: 'bg-slate-100', 
    title: 'text-slate-700' 
  },
  critical: { 
    border: 'border-rose-200', 
    bg: 'bg-rose-50', 
    title: 'text-rose-900' 
  },
  success: { 
    border: 'border-emerald-200', 
    bg: 'bg-emerald-50/30', 
    title: 'text-emerald-900' 
  },
};

const confidenceStyles: Record<ConfidenceLevel, { border: string; bg: string; text: string; label: string }> = {
  high: { 
    border: 'border-emerald-200', 
    bg: 'bg-emerald-50', 
    text: 'text-emerald-700',
    label: 'HIGH CONFIDENCE'
  },
  moderate: { 
    border: 'border-amber-200', 
    bg: 'bg-amber-50', 
    text: 'text-amber-700',
    label: 'MODERATE CONFIDENCE'
  },
  low: { 
    border: 'border-rose-200', 
    bg: 'bg-rose-50', 
    text: 'text-rose-700',
    label: 'LOW CONFIDENCE'
  },
};

interface ClinicalResultPanelProps {
  mode: ResultMode;
  title: string;
  caseId?: string;
  timestamp?: string;
  confidenceLevel?: ConfidenceLevel;
  rationale: ReactNode;
  evidence?: string[];
  requiredActions?: string[];
  nextActions?: string[];
  downstreamWorkflows?: {
    name: string;
    available: boolean;
    reason?: string;
  }[];
  standardizedComment?: string;
  showClinicalConsistency?: boolean;
  onClinicalConsistencyChange?: (consistent: boolean | null) => void;
  onSave?: () => void;
  onCopy?: () => void;
  onEscalate?: () => void;
  onContinue?: () => void;
}

export function ClinicalResultPanel({
  mode,
  title,
  caseId,
  timestamp,
  confidenceLevel,
  rationale,
  evidence,
  requiredActions,
  nextActions,
  downstreamWorkflows,
  standardizedComment,
  showClinicalConsistency,
  onClinicalConsistencyChange,
  onSave,
  onCopy,
  onEscalate,
  onContinue,
}: ClinicalResultPanelProps) {
  const styles = modeStyles[mode];
  const [clinicalConsistent, setClinicalConsistent] = useState<boolean | null>(null);

  return (
    <div className={`rounded-lg border ${styles.border} ${styles.bg}`}>
      {/* Header Row */}
      <div className="border-b border-inherit px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <StatusChip 
            variant={mode === 'blocked' ? 'blocked' : mode === 'critical' ? 'critical' : mode === 'warning' ? 'warning' : mode === 'success' ? 'success' : 'neutral'} 
            label={mode.toUpperCase()} 
          />
          <h3 className={`text-lg font-semibold ${styles.title}`}>{title}</h3>
          {confidenceLevel && (
            <span className={`ml-2 rounded-full px-2 py-0.5 text-xs font-medium border ${confidenceStyles[confidenceLevel].border} ${confidenceStyles[confidenceLevel].bg} ${confidenceStyles[confidenceLevel].text}`}>
              {confidenceStyles[confidenceLevel].label}
            </span>
          )}
          {caseId && (
            <span className="text-sm text-slate-500">
              Case: <span className="font-mono">{caseId}</span>
            </span>
          )}
          {timestamp && (
            <span className="ml-auto text-xs text-slate-400">{timestamp}</span>
          )}
        </div>
      </div>

      {/* Body - Two Columns */}
      <div className="grid gap-4 border-b border-inherit p-4 lg:grid-cols-2">
        {/* Left Column - Rationale & Evidence */}
        <div className="space-y-4">
          <div>
            <h4 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
              Rationale
            </h4>
            <div className="text-sm text-slate-700">{rationale}</div>
          </div>
          
          {evidence && evidence.length > 0 && (
            <div>
              <h4 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
                Evidence
              </h4>
              <ul className="space-y-1">
                {evidence.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                    <span className="mt-1.5 h-1 w-1 rounded-full bg-slate-400" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right Column - Actions & Workflows */}
        <div className="space-y-4">
          {requiredActions && requiredActions.length > 0 && (
            <div>
              <h4 className="mb-2 text-sm font-semibold uppercase tracking-wide text-rose-600">
                Required Actions
              </h4>
              <ul className="space-y-1">
                {requiredActions.map((action, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                    <span className="mt-1 text-rose-500">▸</span>
                    {action}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {nextActions && nextActions.length > 0 && (
            <div>
              <h4 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
                Next Actions
              </h4>
              <ul className="space-y-1">
                {nextActions.map((action, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                    <span className="mt-1 text-slate-400">→</span>
                    {action}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {downstreamWorkflows && downstreamWorkflows.length > 0 && (
            <div>
              <h4 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
                Downstream Workflows
              </h4>
              <div className="flex flex-wrap gap-2">
                {downstreamWorkflows.map((wf) => (
                  <span
                    key={wf.name}
                    className={`inline-flex items-center gap-1.5 rounded px-2 py-1 text-xs ${
                      wf.available 
                        ? 'bg-emerald-100 text-emerald-700' 
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${wf.available ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                    {wf.name}
                    {!wf.available && wf.reason && (
                      <span className="text-slate-400">({wf.reason})</span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer Row */}
      <div className="px-4 py-3">
        {standardizedComment && (
          <div className="mb-3 rounded border border-slate-200 bg-slate-50 p-3">
            <p className="mb-1 text-xs font-medium text-slate-500">Standardized Comment Preview</p>
            <p className="text-sm text-slate-700">{standardizedComment}</p>
          </div>
        )}
        
        {/* Clinical Consistency Check */}
        {showClinicalConsistency && (
          <div className={`mb-3 rounded border p-3 ${clinicalConsistent === false ? 'border-rose-200 bg-rose-50' : clinicalConsistent === true ? 'border-emerald-200 bg-emerald-50' : 'border-slate-200 bg-slate-50'}`}>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
              Clinical Correlation Required
            </p>
            <p className="mb-3 text-sm text-slate-600">
              Does this result fit the clinical picture?
            </p>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={clinicalConsistent === true}
                  onChange={(e) => {
                    const value = e.target.checked ? true : null;
                    setClinicalConsistent(value);
                    onClinicalConsistencyChange?.(value);
                  }}
                  className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-sm text-slate-700">Yes, clinically consistent</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={clinicalConsistent === false}
                  onChange={(e) => {
                    const value = e.target.checked ? false : null;
                    setClinicalConsistent(value);
                    onClinicalConsistencyChange?.(value);
                  }}
                  className="rounded border-slate-300 text-rose-600 focus:ring-rose-500"
                />
                <span className="text-sm text-slate-700">No, inconsistent - requires review</span>
              </label>
            </div>
            {clinicalConsistent === false && (
              <p className="mt-2 text-xs text-rose-600 font-medium">
                ⚠️ Result marked as inconsistent - senior review required before proceeding
              </p>
            )}
          </div>
        )}
        
        <div className="flex flex-wrap items-center gap-2">
          {/* Auto-save indicator */}
          <div className="flex items-center gap-2 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span>Auto-saved to case</span>
          </div>
          {onCopy && (
            <button
              onClick={onCopy}
              className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Copy
            </button>
          )}
          {onEscalate && (
            <button
              onClick={onEscalate}
              className="rounded-md bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"
            >
              Escalate
            </button>
          )}
          {onContinue && (
            <button
              onClick={onContinue}
              className="rounded-md bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700"
            >
              Continue
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
