'use client';

// CHG-0066: Workflow prefill and auto-run when sufficient case data is available

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { WorkflowFormShell } from '@/components/workflows/workflow-form-shell';
import type { Case } from '@/domains/cases';
import { notifyActiveCaseRefresh } from '@/lib/active-case';

type MajorHemorrhageResult = {
  triggers: string[];
  nextLabMinutes: number;
  communicationChecklist: string[];
};

type CallLogEntry = {
  id: string;
  timestamp: string;
  contact: string;
  details: string;
};

type FormState = {
  caseId: string;
  fibrinogen: string;
  platelets: string;
  aptt: string;
  pt: string;
  lastLabMinutesAgo: string;
  callTimestamp: string;
  callContact: string;
  callDetails: string;
};

const defaultState: FormState = {
  caseId: '',
  fibrinogen: '1.2',
  platelets: '60',
  aptt: '85',
  pt: '22',
  lastLabMinutesAgo: '20',
  callTimestamp: '',
  callContact: '',
  callDetails: '',
};

async function fetchCaseForPrefill(caseId: string): Promise<Case | null> {
  const response = await fetch(`/api/cases/${caseId}`);
  if (!response.ok) {
    return null;
  }

  const body = (await response.json()) as { data?: Case };
  return body.data ?? null;
}

function mapHemorrhagePrefill(record: Case): Partial<FormState> {
  const assays = record.externalData?.assays;

  return {
    fibrinogen: typeof assays?.fibrinogen?.value === 'number' ? String(assays.fibrinogen.value) : '',
    platelets: typeof assays?.plateletCount?.value === 'number' ? String(assays.plateletCount.value) : '',
    aptt: typeof assays?.aptt?.value === 'number' ? String(assays.aptt.value) : '',
    pt: typeof assays?.ptInr?.value === 'number' ? String(Math.round(assays.ptInr.value * 12)) : '',
  };
}

function hasSufficientHemorrhageData(record: Case) {
  const assays = record.externalData?.assays;
  return (
    typeof assays?.fibrinogen?.value === 'number' &&
    typeof assays?.plateletCount?.value === 'number' &&
    typeof assays?.aptt?.value === 'number' &&
    typeof assays?.ptInr?.value === 'number'
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
      <p className="font-medium text-slate-900">{label}</p>
      <p className="mt-2">{value}</p>
    </div>
  );
}

function ResultPanel({ result, elapsedSeconds }: { result: MajorHemorrhageResult; elapsedSeconds: number }) {
  const minutes = Math.floor(elapsedSeconds / 60);
  const seconds = elapsedSeconds % 60;

  return (
    <section className="rounded-2xl border border-rose-200 bg-rose-50 p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-rose-950">Rapid mode active</h2>
        <div className="rounded-full bg-white px-4 py-2 text-sm font-medium text-rose-900">
          Timer {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Triggers" value={String(result.triggers.length)} />
        <MetricCard label="Next lab cadence" value={`${result.nextLabMinutes} minutes`} />
        <MetricCard label="Checklist items" value={String(result.communicationChecklist.length)} />
        <MetricCard label="Mode" value="Major hemorrhage" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-rose-900">Triggers</h3>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-rose-900">
            {result.triggers.map((trigger) => (
              <li key={trigger}>{trigger}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-rose-900">Communication checklist</h3>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-rose-900">
            {result.communicationChecklist.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function CallLog({ entries }: { entries: CallLogEntry[] }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-950">Call log</h2>
      {entries.length > 0 ? (
        <ul className="mt-4 space-y-3">
          {entries.map((entry) => (
            <li key={entry.id} className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
              <p className="font-medium text-slate-900">{entry.contact}</p>
              <p className="mt-1">{entry.timestamp}</p>
              <p className="mt-2">{entry.details}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm text-slate-600">No communication entries recorded yet.</p>
      )}
    </section>
  );
}

export function MajorHemorrhageForm({ initialCaseId = '' }: { initialCaseId?: string }) {
  const [form, setForm] = useState<FormState>({ ...defaultState, caseId: initialCaseId });
  const [caseData, setCaseData] = useState<Case | null>(null);
  const [result, setResult] = useState<MajorHemorrhageResult | null>(null);
  const [callLog, setCallLog] = useState<CallLogEntry[]>([]);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [callLogMessage, setCallLogMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLogging, setIsLogging] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const autoRunAttemptedRef = useRef(new Set<string>());
  const debouncedRunTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!initialCaseId) {
      return;
    }

    setForm((previous) => (previous.caseId ? previous : { ...previous, caseId: initialCaseId }));
  }, [initialCaseId]);

  useEffect(() => {
    if (!result) {
      return undefined;
    }

    const interval = window.setInterval(() => {
      setElapsedSeconds((previous) => previous + 1);
    }, 1000);

    return () => window.clearInterval(interval);
  }, [result]);

  const canLogCall = useMemo(
    () => form.caseId.trim() && form.callTimestamp.trim() && form.callContact.trim() && form.callDetails.trim(),
    [form.caseId, form.callContact, form.callDetails, form.callTimestamp],
  );

  const update = (next: Partial<FormState>) => {
    setForm((previous) => ({ ...previous, ...next }));
    setFieldError(null);
    setSubmitError(null);
    setCallLogMessage(null);
  };

  const submit = useCallback(async (activeForm: FormState, suppressFieldError = false) => {
    if (!activeForm.caseId.trim()) {
      if (!suppressFieldError) {
        setFieldError('Case ID is required');
      }
      return;
    }

    setIsSubmitting(true);
    setFieldError(null);
    setSubmitError(null);
    setCallLogMessage(null);

    try {
      const response = await fetch('/api/workflows/major-hemorrhage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caseId: activeForm.caseId.trim(),
          metrics: {
            fibrinogen: Number(activeForm.fibrinogen) || 0,
            platelets: Number(activeForm.platelets) || 0,
            aptt: Number(activeForm.aptt) || 0,
            pt: Number(activeForm.pt) || 0,
            lastLabMinutesAgo: Number(activeForm.lastLabMinutesAgo) || 0,
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`Major hemorrhage request failed with status ${response.status}`);
      }

      const body = (await response.json()) as { data?: MajorHemorrhageResult };
      setResult(body.data ?? null);
      setElapsedSeconds(0);
      notifyActiveCaseRefresh(activeForm.caseId.trim());
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Unable to run major hemorrhage workflow');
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
      const prefill = mapHemorrhagePrefill(record);
      const nextForm = { ...defaultState, caseId, ...prefill };
      setForm((previous) => (previous.caseId === caseId ? { ...previous, ...prefill } : previous));

      if (!autoRunAttemptedRef.current.has(caseId) && hasSufficientHemorrhageData(record)) {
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

    if (!form.caseId.trim() || !form.fibrinogen || !form.platelets || !form.aptt || !form.pt) {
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

  const addCallLogEntry = async () => {
    if (!canLogCall) {
      setFieldError('Call log requires case, timestamp, contact, and details');
      return;
    }

    setIsLogging(true);
    setFieldError(null);
    setSubmitError(null);
    setCallLogMessage(null);

    try {
      const response = await fetch('/api/workflows/major-hemorrhage/call-log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caseId: form.caseId.trim(),
          entry: {
            timestamp: form.callTimestamp,
            contact: form.callContact.trim(),
            details: form.callDetails.trim(),
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`Call log request failed with status ${response.status}`);
      }

      const body = (await response.json()) as { data?: CallLogEntry };
      const created = body.data;
      if (!created) {
        throw new Error('Call log request returned no data');
      }

      setCallLog((previous) => [created, ...previous]);
      setCallLogMessage('Call log entry recorded and persisted.');
      notifyActiveCaseRefresh(form.caseId.trim());
      setForm((previous) => ({
        ...previous,
        callTimestamp: '',
        callContact: '',
        callDetails: '',
      }));
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Unable to save call log');
    } finally {
      setIsLogging(false);
    }
  };

  return (
    <WorkflowFormShell
      title="Major Hemorrhage Support"
      description="Keep the rapid-support view focused on repeat lab cadence, triggers, and communication logging for hemorrhage cases."
      helpHref="/docs#major-hemorrhage"
      step="hemorrhage"
      caseData={caseData}
      caseId={form.caseId}
      casePickerRecommendedScenarios={['MAJOR_HEMORRHAGE']}
      casePickerRecommendedLabel="Showing major hemorrhage cases first. Use “Show all active cases” to override."
      onCaseChange={(value) => update({ caseId: value })}
      actionLabel={isSubmitting ? 'Activating…' : 'Activate rapid mode'}
      onAction={() => {
        submit(form).catch(() => {});
      }}
      actionDisabled={isSubmitting}
      error={submitError ?? fieldError}
      primaryTone="rose"
      result={result ? <ResultPanel result={result} elapsedSeconds={elapsedSeconds} /> : null}
      secondaryContent={(
        <>
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-950">Escalation call log</h2>
            <p className="mt-2 text-sm text-slate-600">Document who was contacted, when, and what was communicated.</p>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              <label className="block text-sm font-medium text-slate-700" htmlFor="callTimestamp">
                Timestamp
                <input
                  id="callTimestamp"
                  type="datetime-local"
                  value={form.callTimestamp}
                  onChange={(event) => update({ callTimestamp: event.target.value })}
                  className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-950"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700" htmlFor="callContact">
                Contact
                <input
                  id="callContact"
                  value={form.callContact}
                  onChange={(event) => update({ callContact: event.target.value })}
                  className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-950"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700" htmlFor="callDetails">
                Details
                <textarea
                  id="callDetails"
                  value={form.callDetails}
                  onChange={(event) => update({ callDetails: event.target.value })}
                  className="min-h-24 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-950"
                />
              </label>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button type="button" onClick={addCallLogEntry} disabled={isLogging} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 disabled:opacity-50">
                {isLogging ? 'Saving…' : 'Add call log entry'}
              </button>
              {callLogMessage ? <p className="text-sm text-emerald-700">{callLogMessage}</p> : null}
            </div>
          </section>

          <CallLog entries={callLog} />
        </>
      )}
    >
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-semibold text-slate-950">Rapid support inputs</h2>
          <p className="mt-1 text-sm text-slate-600">
            The active case context carries the most recent lab picture. Use this form to confirm the current critical values and communication timing.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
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
          <label className="block text-sm font-medium text-slate-700" htmlFor="platelets">
            Platelets
            <input
              id="platelets"
              type="number"
              value={form.platelets}
              onChange={(event) => update({ platelets: event.target.value })}
              className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-950"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700" htmlFor="aptt">
            aPTT
            <input
              id="aptt"
              type="number"
              value={form.aptt}
              onChange={(event) => update({ aptt: event.target.value })}
              className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-950"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700" htmlFor="pt">
            PT
            <input
              id="pt"
              type="number"
              value={form.pt}
              onChange={(event) => update({ pt: event.target.value })}
              className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-950"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700" htmlFor="lastLabMinutesAgo">
            Minutes since last lab set
            <input
              id="lastLabMinutesAgo"
              type="number"
              value={form.lastLabMinutesAgo}
              onChange={(event) => update({ lastLabMinutesAgo: event.target.value })}
              className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-950"
            />
          </label>

          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
            <p className="font-medium">Rapid mode note</p>
            <p className="mt-2">
              Major hemorrhage support is case-critical. Re-enter the current values when the transfusion/lab situation has changed since case intake.
            </p>
          </div>
        </div>
      </div>
    </WorkflowFormShell>
  );
}
