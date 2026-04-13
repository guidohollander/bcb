'use client';

// CHG-0066: Workflow prefill and auto-run when sufficient case data is available

import { useCallback, useEffect, useRef, useState } from 'react';
import { WorkflowFormShell } from '@/components/workflows/workflow-form-shell';
import type { Case } from '@/domains/cases';
import { notifyActiveCaseRefresh } from '@/lib/active-case';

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

async function fetchCaseForPrefill(caseId: string): Promise<Case | null> {
  const response = await fetch(`/api/cases/${caseId}`);
  if (!response.ok) {
    return null;
  }

  const body = (await response.json()) as { data?: Case };
  return body.data ?? null;
}

function inferFibrinMarkerBand(record: Case): FormState['fibrinMarkers'] {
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

function mapDicPrefill(record: Case): Partial<FormState> {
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

function hasSufficientDicData(record: Case) {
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
  const [caseData, setCaseData] = useState<Case | null>(null);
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
      notifyActiveCaseRefresh(activeForm.caseId.trim());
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

      setCaseData(record);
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
    if (!form.caseId.trim()) {
      setCaseData(null);
    }
  }, [form.caseId]);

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
    <WorkflowFormShell
      title="DIC Scoring"
      description="Run DIC scoring only when the case context supports it, while keeping the calculation and interpretation together."
      helpHref="/docs#dic-scoring"
      step="dic"
      caseData={caseData}
      caseId={form.caseId}
      casePickerRecommendedScenarios={['SUSPECTED_DIC']}
      casePickerRecommendedLabel="Showing suspected DIC cases first. Use “Show all active cases” to override."
      onCaseChange={(value) => update({ caseId: value })}
      actionLabel={isSubmitting ? 'Scoring…' : 'Calculate score'}
      onAction={() => {
        submit(form).catch(() => {});
      }}
      actionDisabled={isSubmitting}
      error={error ?? fieldError}
      result={result ? <ResultCard result={result} /> : null}
    >
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-semibold text-slate-950">DIC inputs</h2>
          <p className="mt-1 text-sm text-slate-600">
            Confirm eligibility explicitly, then review the component values that were prefetched from the active case.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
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

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
            <p className="font-medium text-slate-900">Eligibility note</p>
            <p className="mt-2">
              DIC should be scored only in a compatible clinical setting. If the context is uncertain, clarify the case before relying on the score.
            </p>
          </div>
        </div>
      </div>
    </WorkflowFormShell>
  );
}
