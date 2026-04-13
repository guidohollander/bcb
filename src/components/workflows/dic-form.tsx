'use client';

// CHG-0066: Workflow prefill and auto-run when sufficient case data is available

import { useCallback, useEffect, useRef, useState } from 'react';
import { CaseSelector } from '@/components/cases/case-selector';

type DicResult = {
  eligible: boolean;
  total: number;
  components: {
    platelets: number;
    pt: number;
    fibrinMarkers: number;
    fibrinogen: number;
  };
  interpretation: string;
};

type CaseForDicPrefill = {
  externalData?: {
    clinicalContext?: { dicRiskFactors?: boolean };
    assays?: {
      plateletCount?: { value?: number };
      ptInr?: { value?: number };
      fibrinMarkers?: { value?: number };
      fibrinogen?: { value?: number };
      dDimer?: { value?: number };
    };
  };
};

type FormState = {
  caseId: string;
  eligibilityConfirmed: boolean;
  plateletCount: string;
  ptProlongationSeconds: string;
  fibrinMarkers: 'normal' | 'moderate' | 'strong';
  fibrinogen: string;
};

const defaultState: FormState = {
  caseId: '',
  eligibilityConfirmed: false,
  plateletCount: '',
  ptProlongationSeconds: '',
  fibrinMarkers: 'normal',
  fibrinogen: '',
};

async function fetchCaseForPrefill(caseId: string): Promise<CaseForDicPrefill | null> {
  const response = await fetch(`/api/cases/${caseId}`);
  if (!response.ok) {
    return null;
  }

  const body = (await response.json()) as { data?: CaseForDicPrefill };
  return body.data ?? null;
}

function inferFibrinMarkerBand(record: CaseForDicPrefill): FormState['fibrinMarkers'] {
  const markerValue = record.externalData?.assays?.fibrinMarkers?.value ?? record.externalData?.assays?.dDimer?.value;

  if (typeof markerValue !== 'number') {
    return 'normal';
  }

  if (markerValue >= 3) {
    return 'strong';
  }

  if (markerValue >= 1) {
    return 'moderate';
  }

  return 'normal';
}

function mapDicPrefill(record: CaseForDicPrefill): Partial<FormState> {
  const assays = record.externalData?.assays;
  const ptInr = assays?.ptInr?.value;

  return {
    eligibilityConfirmed: Boolean(record.externalData?.clinicalContext?.dicRiskFactors),
    plateletCount: typeof assays?.plateletCount?.value === 'number' ? String(assays?.plateletCount?.value) : '',
    ptProlongationSeconds: typeof ptInr === 'number' ? String(Math.max(0, Math.round((ptInr - 1) * 10))) : '',
    fibrinMarkers: inferFibrinMarkerBand(record),
    fibrinogen: typeof assays?.fibrinogen?.value === 'number' ? String(assays?.fibrinogen?.value) : '',
  };
}

function hasSufficientDicData(record: CaseForDicPrefill) {
  const assays = record.externalData?.assays;
  return (
    Boolean(record.externalData?.clinicalContext?.dicRiskFactors) &&
    typeof assays?.plateletCount?.value === 'number' &&
    typeof assays?.ptInr?.value === 'number' &&
    typeof assays?.fibrinogen?.value === 'number'
  );
}

function ResultCard({ result }: { result: DicResult }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-950">DIC score result</h2>
      <p className="mt-3 text-sm text-slate-700">Eligible: {result.eligible ? 'Yes' : 'No'}</p>
      <p className="mt-2 text-3xl font-semibold text-slate-950">Total score: {result.total}</p>
      <p className="mt-3 text-sm text-slate-700">{result.interpretation}</p>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
          <p className="font-medium text-slate-900">Platelets</p>
          <p className="mt-2">{result.components.platelets}</p>
        </div>
        <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
          <p className="font-medium text-slate-900">PT</p>
          <p className="mt-2">{result.components.pt}</p>
        </div>
        <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
          <p className="font-medium text-slate-900">Fibrin markers</p>
          <p className="mt-2">{result.components.fibrinMarkers}</p>
        </div>
        <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
          <p className="font-medium text-slate-900">Fibrinogen</p>
          <p className="mt-2">{result.components.fibrinogen}</p>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
        <p className="font-medium text-slate-900">Trend placeholder</p>
        <p className="mt-2">Historical trend display will be added when case trend persistence is available.</p>
      </div>
    </section>
  );
}

export function DicForm({ initialCaseId = '' }: { initialCaseId?: string }) {
  const [form, setForm] = useState<FormState>({ ...defaultState, caseId: initialCaseId });
  const [result, setResult] = useState<DicResult | null>(null);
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

  const update = (next: Partial<FormState>) => {
    setForm((previous) => ({ ...previous, ...next }));
    setError(null);
    setFieldError(null);
  };

  const submit = useCallback(async (activeForm: FormState, suppressFieldError = false) => {
    if (!activeForm.caseId.trim()) {
      if (!suppressFieldError) {
        setFieldError('Case ID is required');
      }
      return;
    }

    if (!activeForm.eligibilityConfirmed) {
      if (!suppressFieldError) {
        setFieldError('Eligibility confirmation is required before scoring');
      }
      return;
    }

    if (!activeForm.plateletCount.trim() || !activeForm.ptProlongationSeconds.trim() || !activeForm.fibrinogen.trim()) {
      if (!suppressFieldError) {
        setFieldError('Platelets, PT prolongation, and fibrinogen are required');
      }
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setFieldError(null);
    setResult(null);

    try {
      const response = await fetch('/api/workflows/dic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caseId: activeForm.caseId.trim(),
          input: {
            eligibilityConfirmed: activeForm.eligibilityConfirmed,
            plateletCount: Number(activeForm.plateletCount) || 0,
            ptProlongationSeconds: Number(activeForm.ptProlongationSeconds) || 0,
            fibrinMarkers: activeForm.fibrinMarkers,
            fibrinogen: Number(activeForm.fibrinogen) || 0,
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`DIC request failed with status ${response.status}`);
      }

      const body = (await response.json()) as { data?: DicResult };
      setResult(body.data ?? null);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to run DIC workflow');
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

      const prefill = mapDicPrefill(record);
      const nextForm = { ...defaultState, caseId, ...prefill };
      setForm((previous) => (previous.caseId === caseId ? { ...previous, ...prefill } : previous));

      if (!autoRunAttemptedRef.current.has(caseId) && hasSufficientDicData(record)) {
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

    if (!form.caseId.trim() || !form.eligibilityConfirmed) {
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
            <h1 className="text-2xl font-semibold text-slate-950">DIC Scoring</h1>
            <p className="mt-2 text-sm text-slate-600">
              Confirm eligibility, capture component inputs, and calculate a standardized DIC score.
            </p>
          </div>
          <a href="/docs#dic-scoring" className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700">
            Context help
          </a>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="grid gap-4 md:grid-cols-2">
          <CaseSelector
            value={form.caseId}
            onChange={(value) => update({ caseId: value })}
            label="Case"
            inputId="caseId"
            recommendedScenarios={['SUSPECTED_DIC']}
            recommendedLabel="Showing suspected DIC cases first. Use “Show all active cases” to override."
          />

          <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700" htmlFor="eligibilityConfirmed">
            <input
              id="eligibilityConfirmed"
              type="checkbox"
              checked={form.eligibilityConfirmed}
              onChange={(event) => update({ eligibilityConfirmed: event.target.checked })}
            />
            <span>Eligibility confirmed</span>
          </label>

          <label className="block text-sm font-medium text-slate-700" htmlFor="plateletCount">
            Platelet count
            <input
              id="plateletCount"
              type="number"
              value={form.plateletCount}
              onChange={(event) => update({ plateletCount: event.target.value })}
              className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-950"
            />
          </label>

          <label className="block text-sm font-medium text-slate-700" htmlFor="ptProlongationSeconds">
            PT prolongation (seconds)
            <input
              id="ptProlongationSeconds"
              type="number"
              value={form.ptProlongationSeconds}
              onChange={(event) => update({ ptProlongationSeconds: event.target.value })}
              className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-950"
            />
          </label>

          <label className="block text-sm font-medium text-slate-700" htmlFor="fibrinMarkers">
            Fibrin markers
            <select
              id="fibrinMarkers"
              value={form.fibrinMarkers}
              onChange={(event) => update({ fibrinMarkers: event.target.value as FormState['fibrinMarkers'] })}
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950"
            >
              <option value="normal">Normal</option>
              <option value="moderate">Moderate</option>
              <option value="strong">Strong</option>
            </select>
          </label>

          <label className="block text-sm font-medium text-slate-700" htmlFor="fibrinogen">
            Fibrinogen
            <input
              id="fibrinogen"
              type="number"
              value={form.fibrinogen}
              onChange={(event) => update({ fibrinogen: event.target.value })}
              className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-950"
            />
          </label>
        </div>

        {fieldError ? <p className="mt-4 text-sm text-rose-700">{fieldError}</p> : null}
      </section>

      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <button type="button" onClick={() => submit(form)} disabled={isSubmitting} className="rounded-xl bg-sky-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
          {isSubmitting ? 'Scoring…' : 'Calculate score'}
        </button>
        {error ? <p className="text-sm text-rose-700">{error}</p> : null}
      </section>

      {result ? <ResultCard result={result} /> : null}
    </div>
  );
}
