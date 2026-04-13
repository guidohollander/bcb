'use client';

// CHG-0066: Workflow prefill and auto-run when sufficient case data is available

import { useCallback, useEffect, useRef, useState } from 'react';
import { CommentTemplatePanel } from '@/components/comments/comment-template-panel';
import { WorkflowFormShell } from '@/components/workflows/workflow-form-shell';
import type { Case } from '@/domains/cases';
import { notifyActiveCaseRefresh } from '@/lib/active-case';

type DecisionResult = {
  allow: boolean;
  rationale: string[];
  requiredActions: string[];
};

type TemplateOption = {
  id: string;
  label: string;
  text: string;
};

type FormState = {
  caseId: string;
  anticoagulant: 'NONE' | 'DOAC' | 'UFH' | 'LMWH' | 'WARFARIN' | 'UNKNOWN';
  lastDoseHours: string;
  antiXaLevel: string;
  heparinNeutralized: boolean;
  gate: 'LA_TESTING' | 'CLOTTING_FACTOR' | 'INHIBITOR_ASSESSMENT';
  selectedTemplate: string;
};

const templateOptions: TemplateOption[] = [
  {
    id: 'doac-block',
    label: 'DOAC block comment',
    text: 'Active DOAC exposure may invalidate clot-based pathways; defer or use drug-specific testing.',
  },
  {
    id: 'ufh-neutralize',
    label: 'UFH neutralization comment',
    text: 'UFH interference should be neutralized or delayed before interpretation proceeds.',
  },
  {
    id: 'warfarin-context',
    label: 'Warfarin context comment',
    text: 'Interpret factor-related results in the context of INR and documented warfarin exposure.',
  },
  {
    id: 'unknown-exposure',
    label: 'Unknown exposure comment',
    text: 'Medication history must be clarified before proceeding with anticoagulant-sensitive testing.',
  },
];

const defaultState: FormState = {
  caseId: '',
  anticoagulant: 'NONE',
  lastDoseHours: '',
  antiXaLevel: '',
  heparinNeutralized: false,
  gate: 'LA_TESTING',
  selectedTemplate: templateOptions[0]?.id ?? '',
};

function mapAnticoagulantType(value?: string): FormState['anticoagulant'] {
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

function deriveLastDoseHours(lastDoseAt?: string | Date | null) {
  if (!lastDoseAt) {
    return '';
  }

  const parsed = new Date(lastDoseAt);
  if (Number.isNaN(parsed.getTime())) {
    return '';
  }

  const diffMs = Date.now() - parsed.getTime();
  const hours = Math.max(0, Math.round(diffMs / (1000 * 60 * 60)));
  return String(hours);
}

async function fetchCaseForPrefill(caseId: string): Promise<Case | null> {
  const response = await fetch(`/api/cases/${caseId}`);
  if (!response.ok) {
    return null;
  }

  const body = (await response.json()) as { data?: Case };
  return body.data ?? null;
}

function mapAnticoagulantPrefill(record: Case): Partial<FormState> {
  return {
    anticoagulant: mapAnticoagulantType(record.externalData?.anticoagulant?.type),
    lastDoseHours: deriveLastDoseHours(record.externalData?.anticoagulant?.lastDoseAt),
    antiXaLevel:
      typeof record.externalData?.assays?.antiXa?.value === 'number'
        ? String(record.externalData?.assays?.antiXa?.value)
        : '',
  };
}

function hasSufficientAnticoagulantData(record: Case) {
  return Boolean(record.externalData?.anticoagulant?.type);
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

function ResultCard({ result, selectedTemplate }: { result: DecisionResult; selectedTemplate?: TemplateOption }) {
  const tone = result.allow ? 'border-emerald-200 bg-emerald-50' : 'border-rose-200 bg-rose-50';

  return (
    <section className={`rounded-2xl border p-6 shadow-sm ${tone}`}>
      <h2 className="text-xl font-semibold text-slate-950">Outcome: {result.allow ? 'Proceed with caution' : 'Blocked'}</h2>
      <div className="mt-4 grid gap-6 lg:grid-cols-2">
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-600">Rationale</h3>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-700">
            {result.rationale.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-600">Required actions</h3>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-700">
            {result.requiredActions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
      {selectedTemplate ? (
        <div className="mt-6 rounded-xl border border-slate-200 bg-white/80 p-4">
          <p className="text-sm font-semibold text-slate-900">Selected comment template</p>
          <p className="mt-2 text-sm text-slate-700">{selectedTemplate.text}</p>
        </div>
      ) : null}
    </section>
  );
}

export function AnticoagulantForm({ initialCaseId = '' }: { initialCaseId?: string }) {
  const [form, setForm] = useState<FormState>({ ...defaultState, caseId: initialCaseId });
  const [caseData, setCaseData] = useState<Case | null>(null);
  const [result, setResult] = useState<DecisionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [savedTemplateMessage, setSavedTemplateMessage] = useState<string | null>(null);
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
    setSavedTemplateMessage(null);
  };

  const saveTemplateSelection = async () => {
    if (!form.caseId.trim()) {
      setFieldError('Case ID is required');
      return;
    }

    const template = templateOptions.find((item) => item.id === form.selectedTemplate);
    if (!template) {
      setError('Template not found');
      return;
    }

    const response = await fetch(`/api/cases/${form.caseId.trim()}/audit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventType: 'OUTPUT_GENERATED',
        metadata: {
          workflow: 'anticoagulant',
          templateId: template.id,
          templateText: template.text,
        },
      }),
    });

    if (!response.ok) {
      setError(`Template persistence failed with status ${response.status}`);
      return;
    }

    setSavedTemplateMessage('Comment template saved to the case audit trail.');
  };

  const submit = useCallback(async (activeForm: FormState, suppressFieldError = false) => {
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
      const response = await fetch('/api/workflows/anticoagulant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caseId: activeForm.caseId.trim(),
          context: {
            anticoagulant: activeForm.anticoagulant,
            ...(activeForm.lastDoseHours.trim() ? { lastDoseHours: Number(activeForm.lastDoseHours) || 0 } : {}),
            ...(activeForm.antiXaLevel.trim() ? { antiXaLevel: Number(activeForm.antiXaLevel) || 0 } : {}),
            heparinNeutralized: activeForm.heparinNeutralized,
          },
          gate: activeForm.gate,
        }),
      });

      if (!response.ok) {
        throw new Error(`Anticoagulant request failed with status ${response.status}`);
      }

      const body = (await response.json()) as { data?: DecisionResult };
      setResult(body.data ?? null);
      notifyActiveCaseRefresh(activeForm.caseId.trim());
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to run anticoagulant workflow');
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
      const prefill = mapAnticoagulantPrefill(record);
      const nextForm = { ...defaultState, caseId, ...prefill };
      setForm((previous) => (previous.caseId === caseId ? { ...previous, ...prefill } : previous));

      if (!autoRunAttemptedRef.current.has(caseId) && hasSufficientAnticoagulantData(record)) {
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

    if (!form.caseId.trim() || form.anticoagulant === 'NONE') {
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

  const selectedTemplate = templateOptions.find((item) => item.id === form.selectedTemplate);

  return (
    <WorkflowFormShell
      title="Anticoagulant Interference"
      description="Document exposure and gate-sensitive testing so only anticoagulant-relevant cases continue through this branch."
      helpHref="/docs#anticoagulant-interference"
      step="anticoagulant"
      caseData={caseData}
      caseId={form.caseId}
      casePickerRecommendedScenarios={['ANTICOAGULANT_QUESTION']}
      casePickerRecommendedLabel="Showing anticoagulant-question cases first. Use “Show all active cases” to override."
      onCaseChange={(value) => update({ caseId: value })}
      actionLabel={isSubmitting ? 'Evaluating…' : 'Evaluate interference'}
      onAction={() => {
        submit(form).catch(() => {});
      }}
      actionDisabled={isSubmitting}
      error={error ?? fieldError}
      result={result ? <ResultCard result={result} selectedTemplate={selectedTemplate} /> : null}
      secondaryContent={(
        <CommentTemplatePanel workflow="anticoagulant" />
      )}
    >
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-semibold text-slate-950">Exposure and gate selection</h2>
          <p className="mt-1 text-sm text-slate-600">
            The active case header carries the documented exposure details. Use the fields below only to refine the immediate testing decision.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700" htmlFor="gate">
            Workflow gate
            <select
              id="gate"
              value={form.gate}
              onChange={(event) => update({ gate: event.target.value as FormState['gate'] })}
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950"
            >
              <option value="LA_TESTING">LA testing</option>
              <option value="CLOTTING_FACTOR">Clotting factor</option>
              <option value="INHIBITOR_ASSESSMENT">Inhibitor assessment</option>
            </select>
          </label>

          <label className="block text-sm font-medium text-slate-700" htmlFor="anticoagulant">
            Anticoagulant
            <select
              id="anticoagulant"
              value={form.anticoagulant}
              onChange={(event) => update({ anticoagulant: event.target.value as FormState['anticoagulant'] })}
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

          <label className="block text-sm font-medium text-slate-700" htmlFor="lastDoseHours">
            Last dose hours
            <input
              id="lastDoseHours"
              type="number"
              value={form.lastDoseHours}
              onChange={(event) => update({ lastDoseHours: event.target.value })}
              className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-950"
            />
          </label>

          <label className="block text-sm font-medium text-slate-700" htmlFor="antiXaLevel">
            Anti-Xa level
            <input
              id="antiXaLevel"
              type="number"
              value={form.antiXaLevel}
              onChange={(event) => update({ antiXaLevel: event.target.value })}
              className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-950"
            />
          </label>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
            <p className="font-medium text-slate-900">Interpretation note</p>
            <p className="mt-2">
              If the case context is wrong, correct the case rather than silently carrying a different drug history in this module.
            </p>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          <Checkbox id="heparinNeutralized" label="Heparin neutralized" checked={form.heparinNeutralized} onChange={(value) => update({ heparinNeutralized: value })} />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
          <h2 className="text-xl font-semibold text-slate-950">Comment templates</h2>
          <p className="mt-2 text-sm text-slate-600">Select a standardized output comment and persist it to the case audit trail.</p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700" htmlFor="selectedTemplate">
            Template
            <select
              id="selectedTemplate"
              value={form.selectedTemplate}
              onChange={(event) => update({ selectedTemplate: event.target.value })}
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950"
            >
              {templateOptions.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.label}
                </option>
              ))}
            </select>
          </label>
          <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
            <p className="font-medium text-slate-900">Preview</p>
            <p className="mt-2">{selectedTemplate?.text ?? 'Select a template'}</p>
          </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={saveTemplateSelection} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700">
              Save selected template
            </button>
            {savedTemplateMessage ? <p className="text-sm text-emerald-700">{savedTemplateMessage}</p> : null}
          </div>
        </div>
      </div>
    </WorkflowFormShell>
  );
}
