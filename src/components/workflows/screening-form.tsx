'use client';

// CHG-0066: Workflow prefill and auto-run when sufficient case data is available

import { useCallback, useEffect, useRef, useState } from 'react';
import { CaseSelector } from '@/components/cases/case-selector';
import { CommentTemplatePanel } from '@/components/comments/comment-template-panel';
import { MixingStudyPanel } from '@/components/workflows/mixing-study-panel';

type ScreeningPrompt = {
  action: string;
  requires?: Array<'TT' | 'ANTI_XA' | 'MIXING_IMMEDIATE' | 'MIXING_INCUBATED' | 'ANTICOAGULANT_REVIEW'>;
};

type ScreeningResult = {
  pattern: 'ISOLATED_APTT' | 'ISOLATED_PT' | 'BOTH_PROLONGED' | 'NORMAL' | 'UNINTERPRETABLE';
  reasons: string[];
  prompts: ScreeningPrompt[];
};

type CaseForScreeningPrefill = {
  externalData?: {
    anticoagulant?: { type?: string };
    assays?: {
      ptInr?: { value?: number };
      aptt?: { value?: number };
      tt?: { value?: number };
      antiXa?: { value?: number };
    };
  };
  internalComputed?: {
    mixingStudyOutcome?: {
      immediateCorrection?: number;
      incubatedCorrection?: number;
    };
  };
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

async function fetchCaseForPrefill(caseId: string): Promise<CaseForScreeningPrefill | null> {
  const response = await fetch(`/api/cases/${caseId}`);
  if (!response.ok) {
    return null;
  }

  const body = (await response.json()) as { data?: CaseForScreeningPrefill };
  return body.data ?? null;
}

function mapScreeningPrefill(record: CaseForScreeningPrefill): Partial<ScreeningFormState> {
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

function hasSufficientScreeningData(record: CaseForScreeningPrefill) {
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
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-slate-950">Screening Interpretation</h1>
            <p className="mt-2 text-sm text-slate-600">
              Classify PT/aPTT patterns, surface reflex prompts, and display mixing study preconditions.
            </p>
          </div>
          <a href="/docs#screening-interpretation" className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700">
            Context help
          </a>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <CaseSelector
              value={form.caseId}
              onChange={(value) => update({ caseId: value })}
              label="Case"
              inputId="caseId"
              recommendedScenarios={['ABNORMAL_SCREENING']}
              recommendedLabel="Showing abnormal screening cases first. Use “Show all active cases” to override."
            />
            {fieldError ? <p className="mt-2 text-sm text-rose-700">{fieldError}</p> : null}
          </div>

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
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          <Checkbox id="ptProlonged" label="PT prolonged" checked={form.ptProlonged} onChange={(value) => update({ ptProlonged: value })} />
          <Checkbox id="apttProlonged" label="aPTT prolonged" checked={form.apttProlonged} onChange={(value) => update({ apttProlonged: value })} />
          <Checkbox id="thrombinTimeAvailable" label="Thrombin time available" checked={form.thrombinTimeAvailable} onChange={(value) => update({ thrombinTimeAvailable: value })} />
          <Checkbox id="antiXaAvailable" label="Anti-Xa available" checked={form.antiXaAvailable} onChange={(value) => update({ antiXaAvailable: value })} />
          <Checkbox id="mixingStudyImmediate" label="Immediate mix available" checked={form.mixingStudyImmediate} onChange={(value) => update({ mixingStudyImmediate: value })} />
          <Checkbox id="mixingStudyIncubated" label="Incubated mix available" checked={form.mixingStudyIncubated} onChange={(value) => update({ mixingStudyIncubated: value })} />
        </div>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <button type="button" onClick={() => submit(form)} disabled={isSubmitting} className="rounded-xl bg-sky-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
          {isSubmitting ? 'Running…' : 'Run screening'}
        </button>
        {error ? <p className="text-sm text-rose-700">{error}</p> : null}
      </section>

      {result ? <ScreeningResultCard result={result} /> : null}
      <MixingStudyPanel />
      <CommentTemplatePanel workflow="screening" />
    </div>
  );
}
