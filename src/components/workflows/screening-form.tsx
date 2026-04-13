'use client';

// CHG-0066: Workflow prefill and auto-run when sufficient case data is available

import { useCallback, useEffect, useRef, useState } from 'react';
import { CommentTemplatePanel } from '@/components/comments/comment-template-panel';
import { MixingStudyPanel } from '@/components/workflows/mixing-study-panel';
import { WorkflowFormShell } from '@/components/workflows/workflow-form-shell';
import type { Case } from '@/domains/cases';
import { notifyActiveCaseRefresh } from '@/lib/active-case';

type ScreeningPrompt = {
  action: string;
  requires?: Array<'TT' | 'ANTI_XA' | 'MIXING_IMMEDIATE' | 'MIXING_INCUBATED' | 'ANTICOAGULANT_REVIEW'>;
};

type ScreeningResult = {
  pattern: 'ISOLATED_APTT' | 'ISOLATED_PT' | 'BOTH_PROLONGED' | 'NORMAL' | 'UNINTERPRETABLE';
  reasons: string[];
  prompts: ScreeningPrompt[];
};

type ScreeningFormState = {
  caseId: string;
  ptProlonged: boolean;
  apttProlonged: boolean;
  anticoagulant: 'NONE' | 'DOAC' | 'UFH' | 'LMWH' | 'WARFARIN' | 'UNKNOWN';
  thrombinTimeAvailable: boolean;
  antiXaAvailable: boolean;
  mixingStudyImmediate: boolean;
  mixingStudyIncubated: boolean;
};

const defaultState: ScreeningFormState = {
  caseId: '',
  ptProlonged: false,
  apttProlonged: false,
  anticoagulant: 'NONE',
  thrombinTimeAvailable: false,
  antiXaAvailable: false,
  mixingStudyImmediate: false,
  mixingStudyIncubated: false,
};

function formatLabel(value: string) {
  return value
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function mapAnticoagulantType(value?: string): ScreeningFormState['anticoagulant'] {
  if (!value || value === 'NONE') {
    return 'NONE';
  }

  if (value.startsWith('DOAC')) {
    return 'DOAC';
  }

  if (value === 'UFH' || value === 'LMWH' || value === 'WARFARIN') {
    return value;
  }

  return 'UNKNOWN';
}

async function fetchCaseForPrefill(caseId: string): Promise<Case | null> {
  const response = await fetch(`/api/cases/${caseId}`);
  if (!response.ok) {
    return null;
  }

  const body = (await response.json()) as { data?: Case };
  return body.data ?? null;
}

function mapScreeningPrefill(record: Case): Partial<ScreeningFormState> {
  const assays = record.externalData?.assays;
  const pt = assays?.ptInr?.value;
  const aptt = assays?.aptt?.value;

  return {
    anticoagulant: mapAnticoagulantType(record.externalData?.anticoagulant?.type),
    ptProlonged: typeof pt === 'number' ? pt > 1.2 : false,
    apttProlonged: typeof aptt === 'number' ? aptt > 35 : false,
    thrombinTimeAvailable: typeof assays?.tt?.value === 'number',
    antiXaAvailable: typeof assays?.antiXa?.value === 'number',
    mixingStudyImmediate: typeof record.internalComputed?.mixingStudyOutcome?.immediateCorrection === 'number',
    mixingStudyIncubated: typeof record.internalComputed?.mixingStudyOutcome?.incubatedCorrection === 'number',
  };
}

function hasSufficientScreeningData(record: Case) {
  const assays = record.externalData?.assays;
  return typeof assays?.ptInr?.value === 'number' || typeof assays?.aptt?.value === 'number';
}

function Checkbox({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700" htmlFor={id}>
      <input id={id} type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span>{label}</span>
    </label>
  );
}

function ScreeningResultCard({ result }: { result: ScreeningResult }) {
  const toneMap = {
    ISOLATED_APTT: 'border-sky-200 bg-sky-50 text-sky-900',
    ISOLATED_PT: 'border-violet-200 bg-violet-50 text-violet-900',
    BOTH_PROLONGED: 'border-rose-200 bg-rose-50 text-rose-900',
    NORMAL: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    UNINTERPRETABLE: 'border-amber-200 bg-amber-50 text-amber-900',
  } as const;

  return (
    <section className={`rounded-2xl border p-6 shadow-sm ${toneMap[result.pattern]}`}>
      <h2 className="text-xl font-semibold">Pattern: {formatLabel(result.pattern)}</h2>
      <div className="mt-4 grid gap-6 lg:grid-cols-2">
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide">Reasons</h3>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">
            {result.reasons.map((reason) => (
              <li key={reason}>{formatLabel(reason)}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide">Prompts</h3>
          <ul className="mt-3 space-y-3">
            {result.prompts.map((prompt) => (
              <li key={prompt.action} className="rounded-xl bg-white/70 p-4 text-sm">
                <p className="font-medium">{prompt.action}</p>
                {prompt.requires?.length ? (
                  <p className="mt-2 text-xs opacity-70">Requires: {prompt.requires.map(formatLabel).join(', ')}</p>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function ScreeningForm({ initialCaseId = '' }: { initialCaseId?: string }) {
  const [form, setForm] = useState<ScreeningFormState>({ ...defaultState, caseId: initialCaseId });
  const [caseData, setCaseData] = useState<Case | null>(null);
  const [result, setResult] = useState<ScreeningResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const autoRunAttemptedRef = useRef(new Set<string>());
  const debouncedRunTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!initialCaseId) {
      return;
    }

    setForm((previous) => (previous.caseId ? previous : { ...previous, caseId: initialCaseId }));
  }, [initialCaseId]);

  const update = (next: Partial<ScreeningFormState>) => {
    setForm((previous) => ({ ...previous, ...next }));
    setError(null);
    setFieldError(null);
  };

  const submit = useCallback(async (activeForm: ScreeningFormState, suppressFieldError = false) => {
    if (!activeForm.caseId.trim()) {
      if (!suppressFieldError) {
        setFieldError('Case ID is required');
      }
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setFieldError(null);
    setResult(null);

    try {
      const response = await fetch('/api/workflows/screening', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caseId: activeForm.caseId.trim(),
          input: {
            ptProlonged: activeForm.ptProlonged,
            apttProlonged: activeForm.apttProlonged,
            anticoagulant: activeForm.anticoagulant,
            thrombinTimeAvailable: activeForm.thrombinTimeAvailable,
            antiXaAvailable: activeForm.antiXaAvailable,
            mixingStudyImmediate: activeForm.mixingStudyImmediate,
            mixingStudyIncubated: activeForm.mixingStudyIncubated,
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`Screening request failed with status ${response.status}`);
      }

      const body = (await response.json()) as { data?: ScreeningResult };
      setResult(body.data ?? null);
      notifyActiveCaseRefresh(activeForm.caseId.trim());
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to run screening workflow');
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  useEffect(() => {
    if (!form.caseId.trim()) {
      return undefined;
    }

    let cancelled = false;

    const run = async () => {
      const caseId = form.caseId.trim();
      const record = await fetchCaseForPrefill(caseId);
      if (!record || cancelled) {
        return;
      }

      setCaseData(record);
      const prefill = mapScreeningPrefill(record);
      const nextForm = { ...defaultState, caseId, ...prefill };
      setForm((previous) => (previous.caseId === caseId ? { ...previous, ...prefill } : previous));

      if (!autoRunAttemptedRef.current.has(caseId) && hasSufficientScreeningData(record)) {
        autoRunAttemptedRef.current.add(caseId);
        submit(nextForm, true).catch(() => {});
      }
    };

    run().catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [form.caseId, submit]);

  useEffect(() => {
    if (!form.caseId.trim()) {
      setCaseData(null);
    }
  }, [form.caseId]);

  useEffect(() => {
    if (debouncedRunTimerRef.current !== null) {
      window.clearTimeout(debouncedRunTimerRef.current);
    }

    if (!form.caseId.trim() || (!form.ptProlonged && !form.apttProlonged)) {
      return undefined;
    }

    const timerId = window.setTimeout(() => {
      submit(form, true).catch(() => {});
    }, 400);

    debouncedRunTimerRef.current = timerId;

    return () => {
      if (debouncedRunTimerRef.current !== null) {
        window.clearTimeout(debouncedRunTimerRef.current);
      }
    };
  }, [submit, form]);

  return (
    <WorkflowFormShell
      title="Screening Interpretation"
      description="Classify the screening pattern and carry the case forward into only the relevant follow-on workflows."
      helpHref="/docs#screening-interpretation"
      step="screening"
      caseData={caseData}
      caseId={form.caseId}
      casePickerRecommendedScenarios={['ABNORMAL_SCREENING']}
      casePickerRecommendedLabel="Showing abnormal screening cases first. Use “Show all active cases” to override."
      onCaseChange={(value) => update({ caseId: value })}
      actionLabel={isSubmitting ? 'Running…' : 'Run screening'}
      onAction={() => {
        submit(form).catch(() => {});
      }}
      actionDisabled={isSubmitting}
      error={error ?? fieldError}
      result={result ? <ScreeningResultCard result={result} /> : null}
      secondaryContent={(
        <>
          <MixingStudyPanel />
          <CommentTemplatePanel workflow="screening" />
        </>
      )}
    >
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-semibold text-slate-950">Derived screening inputs</h2>
          <p className="mt-1 text-sm text-slate-600">
            These fields are prefetched from the active case. Adjust them only when the current review requires a correction before rerunning the interpretation.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700" htmlFor="anticoagulant">
            Anticoagulant context
            <select
              id="anticoagulant"
              value={form.anticoagulant}
              onChange={(event) => update({ anticoagulant: event.target.value as ScreeningFormState['anticoagulant'] })}
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950"
            >
              <option value="NONE">None</option>
              <option value="DOAC">DOAC</option>
              <option value="UFH">UFH</option>
              <option value="LMWH">LMWH</option>
              <option value="WARFARIN">Warfarin</option>
              <option value="UNKNOWN">Unknown</option>
            </select>
          </label>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
            <p className="font-medium text-slate-900">Interpretation note</p>
            <p className="mt-2">
              PT/INR, aPTT, TT, anti-Xa, and mixing availability are summarized in the active case context so the form can stay focused on the screening decision itself.
            </p>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          <Checkbox id="ptProlonged" label="PT prolonged" checked={form.ptProlonged} onChange={(value) => update({ ptProlonged: value })} />
          <Checkbox id="apttProlonged" label="aPTT prolonged" checked={form.apttProlonged} onChange={(value) => update({ apttProlonged: value })} />
          <Checkbox id="thrombinTimeAvailable" label="Thrombin time available" checked={form.thrombinTimeAvailable} onChange={(value) => update({ thrombinTimeAvailable: value })} />
          <Checkbox id="antiXaAvailable" label="Anti-Xa available" checked={form.antiXaAvailable} onChange={(value) => update({ antiXaAvailable: value })} />
          <Checkbox id="mixingStudyImmediate" label="Immediate mix available" checked={form.mixingStudyImmediate} onChange={(value) => update({ mixingStudyImmediate: value })} />
          <Checkbox id="mixingStudyIncubated" label="Incubated mix available" checked={form.mixingStudyIncubated} onChange={(value) => update({ mixingStudyIncubated: value })} />
        </div>
      </div>
    </WorkflowFormShell>
  );
}
