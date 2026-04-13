'use client';

// CHG-0066: Workflow prefill and auto-run when sufficient case data is available

import { useCallback, useEffect, useRef, useState } from 'react';
import { CaseSelector } from '@/components/cases/case-selector';

type CaseForTriagePrefill = {
  externalData?: {
    specimen?: {
      tubeType?: string;
      fillPercentage?: number;
      lineDraw?: boolean;
      hemolysis?: boolean;
      clotsObserved?: boolean;
      highHematocritFlag?: boolean;
      transportMinutes?: number;
    };
  };
};

type TriageResult = {
  decision: 'ACCEPT' | 'HOLD_REVIEW' | 'RECOLLECT';
  reasons: string[];
  nextActions?: string[];
  recommendations?: string[];
  override?: {
    userId: string;
    rationale: string;
    createdAt?: string;
  };
};

type FormState = {
  caseId: string;
  tubeType: 'citrate' | 'other';
  fillPercentage: string;
  lineDraw: boolean;
  hemolysis: boolean;
  clotsObserved: boolean;
  highHematocrit: boolean;
  transportMinutes: string;
  overrideEnabled: boolean;
  overrideUserId: string;
  overrideRationale: string;
};

const defaultState: FormState = {
  caseId: '',
  tubeType: 'citrate',
  fillPercentage: '100',
  lineDraw: false,
  hemolysis: false,
  clotsObserved: false,
  highHematocrit: false,
  transportMinutes: '0',
  overrideEnabled: false,
  overrideUserId: '',
  overrideRationale: '',
};

function formatLabel(value: string) {
  return value
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

async function fetchCaseForPrefill(caseId: string): Promise<CaseForTriagePrefill | null> {
  const response = await fetch(`/api/cases/${caseId}`);
  if (!response.ok) {
    return null;
  }

  const body = (await response.json()) as { data?: CaseForTriagePrefill };
  return body.data ?? null;
}

function mapTriagePrefill(record: CaseForTriagePrefill): Partial<FormState> {
  const specimen = record.externalData?.specimen;

  if (!specimen) {
    return {};
  }

  return {
    tubeType: specimen.tubeType === 'citrate' ? 'citrate' : 'other',
    fillPercentage: typeof specimen.fillPercentage === 'number' ? String(specimen.fillPercentage) : '',
    lineDraw: Boolean(specimen.lineDraw),
    hemolysis: Boolean(specimen.hemolysis),
    clotsObserved: Boolean(specimen.clotsObserved),
    highHematocrit: Boolean(specimen.highHematocritFlag),
    transportMinutes: typeof specimen.transportMinutes === 'number' ? String(specimen.transportMinutes) : '',
  };
}

function hasSufficientTriageData(form: FormState) {
  return form.tubeType.length > 0 && form.fillPercentage.trim().length > 0 && form.transportMinutes.trim().length > 0;
}

function validateTriage(activeForm: FormState) {
  const nextErrors: Record<string, string> = {};

  if (!activeForm.caseId.trim()) {
    nextErrors.caseId = 'Case ID is required';
  }

  const fill = Number(activeForm.fillPercentage);
  if (Number.isNaN(fill) || fill < 0 || fill > 100) {
    nextErrors.fillPercentage = 'Fill percentage must be between 0 and 100';
  }

  const transport = Number(activeForm.transportMinutes);
  if (Number.isNaN(transport) || transport < 0) {
    nextErrors.transportMinutes = 'Transport minutes must be 0 or greater';
  }

  if (activeForm.overrideEnabled && !activeForm.overrideRationale.trim()) {
    nextErrors.overrideRationale = 'Override rationale is required';
  }

  if (activeForm.overrideEnabled && !activeForm.overrideUserId.trim()) {
    nextErrors.overrideUserId = 'Override user is required';
  }

  return nextErrors;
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
  onChange: (next: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700" htmlFor={id}>
      <input id={id} type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span>{label}</span>
    </label>
  );
}

function ResultCard({ result }: { result: TriageResult }) {
  const toneMap = {
    ACCEPT: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    HOLD_REVIEW: 'border-amber-200 bg-amber-50 text-amber-900',
    RECOLLECT: 'border-rose-200 bg-rose-50 text-rose-900',
  } as const;

  const nextActions = result.nextActions ?? result.recommendations ?? [];

  return (
    <section className={`rounded-2xl border p-6 shadow-sm ${toneMap[result.decision]}`}>
      <h2 className="text-xl font-semibold">Decision: {formatLabel(result.decision)}</h2>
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
          <h3 className="text-sm font-semibold uppercase tracking-wide">Next actions</h3>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">
            {nextActions.map((action) => (
              <li key={action}>{action}</li>
            ))}
          </ul>
        </div>
      </div>
      {result.override ? (
        <div className="mt-6 rounded-xl border border-slate-200 bg-white/70 p-4 text-sm">
          <p className="font-semibold text-slate-900">Override recorded</p>
          <p className="mt-2 text-slate-700">User: {result.override.userId}</p>
          <p className="mt-1 text-slate-700">Rationale: {result.override.rationale}</p>
        </div>
      ) : null}
    </section>
  );
}

export function SpecimenTriageForm({ initialCaseId = '' }: { initialCaseId?: string }) {
  const [form, setForm] = useState<FormState>({ ...defaultState, caseId: initialCaseId });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<TriageResult | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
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
    setErrors({});
    setSubmitError(null);
  };

  const handleSubmit = useCallback(async (activeForm: FormState, suppressValidationErrors = false) => {
    const nextErrors = validateTriage(activeForm);

    if (Object.keys(nextErrors).length > 0) {
      if (!suppressValidationErrors) {
        setErrors(nextErrors);
      }
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    setSubmitError(null);
    setResult(null);

    try {
      const fillNum: number = Number(activeForm.fillPercentage) || 0;
      const transportNum: number = Number(activeForm.transportMinutes) || 0;
      const triageResponse = await fetch('/api/workflows/specimen-integrity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caseId: activeForm.caseId.trim(),
          input: {
            tubeType: activeForm.tubeType,
            fillPercentage: fillNum,
            lineDraw: activeForm.lineDraw,
            hemolysis: activeForm.hemolysis,
            clotsObserved: activeForm.clotsObserved,
            highHematocrit: activeForm.highHematocrit,
            transportMinutes: transportNum,
          },
        }),
      });

      if (!triageResponse.ok) {
        throw new Error(`Triage request failed with status ${triageResponse.status}`);
      }

      const triageBody = (await triageResponse.json()) as { data?: TriageResult };
      let nextResult: TriageResult = triageBody.data ?? {
        decision: 'HOLD_REVIEW',
        reasons: ['UNKNOWN_RESPONSE'],
      };

      if (activeForm.overrideEnabled) {
        const overrideResponse = await fetch(`/api/cases/${activeForm.caseId.trim()}/audit`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            eventType: 'OVERRIDE_ENTERED',
            userId: activeForm.overrideUserId.trim(),
            metadata: {
              workflow: 'specimen-integrity',
              rationale: activeForm.overrideRationale.trim(),
            },
          }),
        });

        if (!overrideResponse.ok) {
          throw new Error(`Override audit request failed with status ${overrideResponse.status}`);
        }

        nextResult = {
          ...nextResult,
          override: {
            userId: activeForm.overrideUserId.trim(),
            rationale: activeForm.overrideRationale.trim(),
          },
        };
      }

      setResult(nextResult);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Unable to run triage workflow');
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

      const prefill = mapTriagePrefill(record);
      setForm((previous) => {
        if (previous.caseId !== caseId) {
          return previous;
        }

        const nextForm = { ...previous, ...prefill };

        if (!autoRunAttemptedRef.current.has(caseId) && hasSufficientTriageData(nextForm)) {
          autoRunAttemptedRef.current.add(caseId);
          handleSubmit(nextForm, true).catch(() => {});
        }

        return nextForm;
      });
    };

    run().catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [form.caseId, handleSubmit]);

  useEffect(() => {
    if (debouncedRunTimerRef.current !== null) {
      window.clearTimeout(debouncedRunTimerRef.current);
    }

    if (!form.caseId.trim() || !hasSufficientTriageData(form)) {
      return undefined;
    }

    const timerId = window.setTimeout(() => {
      handleSubmit(form, true).catch(() => {});
    }, 400);

    debouncedRunTimerRef.current = timerId;

    return () => {
      if (debouncedRunTimerRef.current !== null) {
        window.clearTimeout(debouncedRunTimerRef.current);
      }
    };
  }, [handleSubmit, form]);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-slate-950">Specimen Integrity Triage</h1>
            <p className="mt-2 text-sm text-slate-600">
              Run the specimen integrity workflow against an existing case and capture an override rationale when
              a local exception is required.
            </p>
          </div>
          <a href="/docs#specimen-integrity" className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700">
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
              recommendedLabel="Specimen integrity is a universal intake gate, so all active cases are available."
            />
            {errors.caseId ? <p className="mt-2 text-sm text-rose-700">{errors.caseId}</p> : null}
          </div>

          <label className="block text-sm font-medium text-slate-700" htmlFor="tubeType">
            Tube type
            <select
              id="tubeType"
              value={form.tubeType}
              onChange={(event) => update({ tubeType: event.target.value as FormState['tubeType'] })}
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950"
            >
              <option value="citrate">Citrate</option>
              <option value="other">Other</option>
            </select>
          </label>

          <label className="block text-sm font-medium text-slate-700" htmlFor="fillPercentage">
            Fill percentage
            <input
              id="fillPercentage"
              type="number"
              value={form.fillPercentage}
              onChange={(event) => update({ fillPercentage: event.target.value })}
              className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-950"
            />
            {errors.fillPercentage ? <p className="mt-2 text-sm text-rose-700">{errors.fillPercentage}</p> : null}
          </label>

          <label className="block text-sm font-medium text-slate-700" htmlFor="transportMinutes">
            Transport minutes
            <input
              id="transportMinutes"
              type="number"
              value={form.transportMinutes}
              onChange={(event) => update({ transportMinutes: event.target.value })}
              className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-950"
            />
            {errors.transportMinutes ? <p className="mt-2 text-sm text-rose-700">{errors.transportMinutes}</p> : null}
          </label>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <Checkbox id="lineDraw" label="Line draw risk" checked={form.lineDraw} onChange={(value) => update({ lineDraw: value })} />
          <Checkbox id="hemolysis" label="Hemolysis present" checked={form.hemolysis} onChange={(value) => update({ hemolysis: value })} />
          <Checkbox id="clotsObserved" label="Clots observed" checked={form.clotsObserved} onChange={(value) => update({ clotsObserved: value })} />
          <Checkbox id="highHematocrit" label="High hematocrit" checked={form.highHematocrit} onChange={(value) => update({ highHematocrit: value })} />
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-slate-950">Override</h2>
            <p className="mt-2 text-sm text-slate-600">Require rationale and user attribution when overriding triage outcomes.</p>
          </div>
          <Checkbox id="overrideEnabled" label="Enable override" checked={form.overrideEnabled} onChange={(value) => update({ overrideEnabled: value })} />
        </div>

        {form.overrideEnabled ? (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700" htmlFor="overrideUserId">
              Override user
              <input
                id="overrideUserId"
                value={form.overrideUserId}
                onChange={(event) => update({ overrideUserId: event.target.value })}
                className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-950"
              />
              {errors.overrideUserId ? <p className="mt-2 text-sm text-rose-700">{errors.overrideUserId}</p> : null}
            </label>

            <label className="block text-sm font-medium text-slate-700" htmlFor="overrideRationale">
              Override rationale
              <textarea
                id="overrideRationale"
                value={form.overrideRationale}
                onChange={(event) => update({ overrideRationale: event.target.value })}
                className="min-h-24 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-950"
              />
              {errors.overrideRationale ? <p className="mt-2 text-sm text-rose-700">{errors.overrideRationale}</p> : null}
            </label>
          </div>
        ) : null}
      </section>

      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <button type="button" onClick={() => handleSubmit(form)} disabled={isSubmitting} className="rounded-xl bg-sky-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
          {isSubmitting ? 'Running…' : 'Run triage'}
        </button>
        {submitError ? <p className="text-sm text-rose-700">{submitError}</p> : null}
      </section>

      {result ? <ResultCard result={result} /> : null}
    </div>
  );
}
