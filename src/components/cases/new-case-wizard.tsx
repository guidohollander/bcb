'use client';

// CHG-0061: Traceability header added during drift remediation

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ddimerAcknowledgmentMessage, detectDdimerMismatch } from '@/lib/safety/ddimer';
import {
  blankNewCaseDraft,
  buildCreateCasePayload,
  buildSampleNewCaseDraft,
  draftStorageKey,
  getStepErrors,
  type NewCaseDraft,
} from './new-case-wizard-schema';

type FieldErrors = Record<string, string>;

type StepDefinition = {
  title: string;
  description: string;
};

const steps: StepDefinition[] = [
  {
    title: 'Case identity',
    description: 'Capture the identifiers, workflow status, urgency, and clinical question.',
  },
  {
    title: 'Clinical context',
    description: 'Record anticoagulant exposure, clinical context, and relevant notes.',
  },
  {
    title: 'Specimen metadata',
    description: 'Capture collection details and specimen integrity risk factors.',
  },
  {
    title: 'Initial assays',
    description: 'Record key initial results before creating the case.',
  },
];

function Stepper({ currentStep }: { currentStep: number }) {
  return (
    <ol className="grid gap-3 md:grid-cols-4" aria-label="New case steps">
      {steps.map((step, index) => {
        const active = index === currentStep;
        const completed = index < currentStep;

        let statusLabel = 'Upcoming';

        if (completed) {
          statusLabel = 'Completed';
        } else if (active) {
          statusLabel = 'Current step';
        }

        return (
          <li
            key={step.title}
            className={[
              'rounded-2xl border p-4 shadow-sm',
              active ? 'border-sky-400 bg-sky-50' : 'border-slate-200 bg-white',
            ].join(' ')}
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">Step {index + 1}</p>
            <p className="mt-2 text-sm font-semibold text-slate-950">{step.title}</p>
            <p className="mt-2 text-xs text-slate-600">{statusLabel}</p>
          </li>
        );
      })}
    </ol>
  );
}

function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm font-medium text-slate-700" htmlFor={htmlFor}>
      {label}
      <div className="mt-2">{children}</div>
      {error ? <p className="mt-2 text-sm text-rose-700">{error}</p> : null}
    </label>
  );
}

function TextInput({
  id,
  value,
  onChange,
  placeholder,
  type = 'text',
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: 'text' | 'datetime-local' | 'number';
}) {
  return (
    <input
      id={id}
      type={type}
      value={value}
      placeholder={placeholder}
      onChange={(event) => onChange(event.target.value)}
      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-950 outline-none transition focus:border-sky-500"
    />
  );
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

function StepOne({ draft, errors, onChange }: { draft: NewCaseDraft; errors: FieldErrors; onChange: (next: Partial<NewCaseDraft>) => void }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Field label="Patient ID" htmlFor="patientId" error={errors.patientId}>
        <TextInput id="patientId" value={draft.patientId} onChange={(value) => onChange({ patientId: value })} />
      </Field>
      <Field label="MRN" htmlFor="mrn" error={errors.mrn}>
        <TextInput id="mrn" value={draft.mrn} onChange={(value) => onChange({ mrn: value })} />
      </Field>
      <Field label="Encounter ID" htmlFor="encounterId">
        <TextInput id="encounterId" value={draft.encounterId} onChange={(value) => onChange({ encounterId: value })} />
      </Field>
      <Field label="Ordering Provider" htmlFor="orderingProvider">
        <TextInput id="orderingProvider" value={draft.orderingProvider} onChange={(value) => onChange({ orderingProvider: value })} />
      </Field>
      <Field label="Status" htmlFor="status">
        <select
          id="status"
          value={draft.status}
          onChange={(event) => onChange({ status: event.target.value as NewCaseDraft['status'] })}
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950"
        >
          <option value="OPEN">Open</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="ESCALATED">Escalated</option>
          <option value="CLOSED">Closed</option>
        </select>
      </Field>
      <Field label="Urgency" htmlFor="urgency">
        <select
          id="urgency"
          value={draft.urgency}
          onChange={(event) => onChange({ urgency: event.target.value as NewCaseDraft['urgency'] })}
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950"
        >
          <option value="ROUTINE">Routine</option>
          <option value="PRIORITY">Priority</option>
          <option value="STAT">Stat</option>
        </select>
      </Field>
      <Field label="Reason for Consult" htmlFor="reasonForConsult" error={errors.reasonForConsult}>
        <textarea
          id="reasonForConsult"
          value={draft.reasonForConsult}
          onChange={(event) => onChange({ reasonForConsult: event.target.value })}
          placeholder="Describe the clinical question or reason for consultation..."
          className="min-h-20 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-950"
        />
      </Field>
      {draft.suggestedScenario && (
        <Field label="Suggested Scenario" htmlFor="suggestedScenario">
          <div className="rounded-xl border border-sky-200 bg-sky-50 p-3">
            <p className="text-sm font-medium text-sky-900">{draft.suggestedScenario.replace(/_/g, ' ').toLowerCase()}</p>
            <p className="mt-1 text-xs text-sky-700">Based on your clinical question</p>
          </div>
        </Field>
      )}
      <Field label="Confirmed Scenario" htmlFor="confirmedScenario">
        <select
          id="confirmedScenario"
          value={draft.confirmedScenario || ''}
          onChange={(event) => onChange({ confirmedScenario: event.target.value as NewCaseDraft['confirmedScenario'] || undefined })}
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950"
        >
          <option value="">Select scenario...</option>
          <option value="ABNORMAL_SCREENING">Abnormal Screening</option>
          <option value="ANTICOAGULANT_QUESTION">Anticoagulant Question</option>
          <option value="MAJOR_HEMORRHAGE">Major Hemorrhage</option>
          <option value="SUSPECTED_DIC">Suspected DIC</option>
        </select>
      </Field>
    </div>
  );
}

function StepTwo({ draft, onChange }: { draft: NewCaseDraft; onChange: (next: Partial<NewCaseDraft>) => void }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Field label="Anticoagulant type" htmlFor="anticoagulantType">
        <select
          id="anticoagulantType"
          value={draft.anticoagulantType}
          onChange={(event) => onChange({ anticoagulantType: event.target.value as NewCaseDraft['anticoagulantType'] })}
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950"
        >
          <option value="NONE">None</option>
          <option value="DOAC_APIXABAN">DOAC Apixaban</option>
          <option value="DOAC_RIVAROXABAN">DOAC Rivaroxaban</option>
          <option value="DOAC_DABIGATRAN">DOAC Dabigatran</option>
          <option value="UFH">UFH</option>
          <option value="LMWH">LMWH</option>
          <option value="WARFARIN">Warfarin</option>
          <option value="UNKNOWN">Unknown</option>
        </select>
      </Field>
      <Field label="Last dose" htmlFor="lastDoseAt">
        <TextInput id="lastDoseAt" type="datetime-local" value={draft.lastDoseAt} onChange={(value) => onChange({ lastDoseAt: value })} />
      </Field>
      <Field label="Source" htmlFor="anticoagulantSource">
        <TextInput id="anticoagulantSource" value={draft.anticoagulantSource} onChange={(value) => onChange({ anticoagulantSource: value })} />
      </Field>
      <Field label="Verified by" htmlFor="verifiedBy">
        <TextInput id="verifiedBy" value={draft.verifiedBy} onChange={(value) => onChange({ verifiedBy: value })} />
      </Field>
      <Field label="Indication" htmlFor="indication">
        <TextInput id="indication" value={draft.indication} onChange={(value) => onChange({ indication: value })} />
      </Field>
      <Field label="Location" htmlFor="location">
        <TextInput id="location" value={draft.location} onChange={(value) => onChange({ location: value })} />
      </Field>
      <Field label="Anticoagulant comments" htmlFor="anticoagulantComments">
        <textarea
          id="anticoagulantComments"
          value={draft.anticoagulantComments}
          onChange={(event) => onChange({ anticoagulantComments: event.target.value })}
          className="min-h-24 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-950"
        />
      </Field>
      <Field label="Clinical notes" htmlFor="notes">
        <textarea
          id="notes"
          value={draft.notes}
          onChange={(event) => onChange({ notes: event.target.value })}
          className="min-h-24 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-950"
        />
      </Field>
      <div className="grid gap-3 md:col-span-2 md:grid-cols-2 xl:grid-cols-4">
        <Checkbox id="bleedingSymptoms" label="Bleeding symptoms" checked={draft.bleedingSymptoms} onChange={(value) => onChange({ bleedingSymptoms: value })} />
        <Checkbox id="thromboticRisk" label="Thrombotic risk" checked={draft.thromboticRisk} onChange={(value) => onChange({ thromboticRisk: value })} />
        <Checkbox id="dicRiskFactors" label="DIC risk factors" checked={draft.dicRiskFactors} onChange={(value) => onChange({ dicRiskFactors: value })} />
        <Checkbox id="pregnancyStatus" label="Pregnancy status" checked={draft.pregnancyStatus} onChange={(value) => onChange({ pregnancyStatus: value })} />
      </div>
    </div>
  );
}

function StepThree({ draft, errors, onChange }: { draft: NewCaseDraft; errors: FieldErrors; onChange: (next: Partial<NewCaseDraft>) => void }) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-slate-900">Collection Details</h3>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Field label="Collection time" htmlFor="collectionTime" error={errors.collectionTime}>
            <TextInput id="collectionTime" type="datetime-local" value={draft.collectionTime} onChange={(value) => onChange({ collectionTime: value })} />
          </Field>
          <Field label="Tube type" htmlFor="tubeType" error={errors.tubeType}>
            <TextInput id="tubeType" value={draft.tubeType} onChange={(value) => onChange({ tubeType: value })} />
          </Field>
          <Field label="Fill percentage" htmlFor="fillPercentage" error={errors.fillPercentage}>
            <TextInput id="fillPercentage" type="number" value={draft.fillPercentage} onChange={(value) => onChange({ fillPercentage: value })} />
          </Field>
          <Field label="Transport minutes" htmlFor="transportMinutes" error={errors.transportMinutes}>
            <TextInput id="transportMinutes" type="number" value={draft.transportMinutes} onChange={(value) => onChange({ transportMinutes: value })} />
          </Field>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-medium text-slate-900">Provenance Details</h3>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Field label="Specimen Source" htmlFor="specimenSource">
            <select
              id="specimenSource"
              value={draft.specimenSource ?? ''}
              onChange={(event) => onChange({ specimenSource: event.target.value as NewCaseDraft['specimenSource'] || undefined })}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950"
            >
              <option value="">Select source...</option>
              <option value="PERIPHERAL">Peripheral</option>
              <option value="CENTRAL_LINE">Central Line</option>
              <option value="ARTERIAL">Arterial</option>
              <option value="UNKNOWN">Unknown</option>
            </select>
          </Field>
          <Field label="Exact Hematocrit" htmlFor="exactHematocrit">
            <TextInput id="exactHematocrit" type="number" value={draft.exactHematocrit ?? ''} onChange={(value) => onChange({ exactHematocrit: value })} placeholder="e.g., 45.2" />
          </Field>
          <Field label="Processing Delay (minutes)" htmlFor="processingDelayMinutes">
            <TextInput id="processingDelayMinutes" type="number" value={draft.processingDelayMinutes ?? ''} onChange={(value) => onChange({ processingDelayMinutes: value })} placeholder="e.g., 60" />
          </Field>
          <Field label="Assay Platform" htmlFor="assayPlatform">
            <select
              id="assayPlatform"
              value={draft.assayPlatform || ''}
              onChange={(event) => onChange({ assayPlatform: event.target.value as NewCaseDraft['assayPlatform'] || undefined })}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950"
            >
              <option value="">Select platform...</option>
              <option value="SYSMEX">Sysmex</option>
              <option value="STAGO">Stago</option>
              <option value="IL">Instrumentation Laboratory</option>
              <option value="BECKMAN">Beckman</option>
              <option value="OTHER">Other</option>
              <option value="UNKNOWN">Unknown</option>
            </select>
          </Field>
          <Field label="Medication History Source Confidence" htmlFor="medicationHistorySourceConfidence">
            <select
              id="medicationHistorySourceConfidence"
              value={draft.medicationHistorySourceConfidence || ''}
              onChange={(event) => onChange({ medicationHistorySourceConfidence: event.target.value as NewCaseDraft['medicationHistorySourceConfidence'] || undefined })}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950"
            >
              <option value="">Select confidence...</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
              <option value="UNKNOWN">Unknown</option>
            </select>
          </Field>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-medium text-slate-900">Specimen Integrity Flags</h3>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <Checkbox id="lineDraw" label="Line draw" checked={draft.lineDraw} onChange={(value) => onChange({ lineDraw: value })} />
          <Checkbox id="hemolysis" label="Hemolysis" checked={draft.hemolysis} onChange={(value) => onChange({ hemolysis: value })} />
          <Checkbox id="clotsObserved" label="Clots observed" checked={draft.clotsObserved} onChange={(value) => onChange({ clotsObserved: value })} />
          <Checkbox id="highHematocritFlag" label="High hematocrit flag" checked={draft.highHematocritFlag} onChange={(value) => onChange({ highHematocritFlag: value })} />
        </div>
      </div>
    </div>
  );
}

function AssayPair({
  label,
  valueId,
  unitId,
  value,
  unit,
  onChange,
  errors,
}: {
  label: string;
  valueId: keyof NewCaseDraft;
  unitId: keyof NewCaseDraft;
  value: string;
  unit: string;
  onChange: (next: Partial<NewCaseDraft>) => void;
  errors: FieldErrors;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_180px]">
      <Field label={`${label} value`} htmlFor={String(valueId)} error={errors[String(valueId)]}>
        <TextInput id={String(valueId)} type="number" value={value} onChange={(nextValue) => onChange({ [valueId]: nextValue })} />
      </Field>
      <Field label={`${label} unit`} htmlFor={String(unitId)} error={errors[String(unitId)]}>
        <TextInput id={String(unitId)} value={unit} onChange={(nextValue) => onChange({ [unitId]: nextValue })} />
      </Field>
    </div>
  );
}

function StepFour({ draft, errors, onChange }: { draft: NewCaseDraft; errors: FieldErrors; onChange: (next: Partial<NewCaseDraft>) => void }) {
  return (
    <div className="space-y-4">
      <AssayPair label="PT/INR" valueId="ptInrValue" unitId="ptInrUnit" value={draft.ptInrValue} unit={draft.ptInrUnit} onChange={onChange} errors={errors} />
      <AssayPair label="aPTT" valueId="apttValue" unitId="apttUnit" value={draft.apttValue} unit={draft.apttUnit} onChange={onChange} errors={errors} />
      <AssayPair label="Fibrinogen" valueId="fibrinogenValue" unitId="fibrinogenUnit" value={draft.fibrinogenValue} unit={draft.fibrinogenUnit} onChange={onChange} errors={errors} />
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_180px_180px]">
        <Field label="D-dimer value" htmlFor="dDimerValue" error={errors.dDimerValue}>
          <TextInput id="dDimerValue" type="number" value={draft.dDimerValue} onChange={(value) => onChange({ dDimerValue: value })} />
        </Field>
        <Field label="D-dimer unit" htmlFor="dDimerUnit">
          <select id="dDimerUnit" value={draft.dDimerUnit} onChange={(event) => onChange({ dDimerUnit: event.target.value as NewCaseDraft['dDimerUnit'] })} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950">
            <option value="FEU">FEU</option>
            <option value="DDU">DDU</option>
          </select>
        </Field>
        <Field label="Threshold unit" htmlFor="thresholdUnit">
          <select id="thresholdUnit" value={draft.thresholdUnit} onChange={(event) => onChange({ thresholdUnit: event.target.value as NewCaseDraft['thresholdUnit'] })} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950">
            <option value="FEU">FEU</option>
            <option value="DDU">DDU</option>
          </select>
        </Field>
      </div>
      {detectDdimerMismatch(draft.dDimerUnit, draft.thresholdUnit) ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <p>{ddimerAcknowledgmentMessage(draft.dDimerUnit, draft.thresholdUnit)}</p>
          <label className="mt-3 flex items-center gap-3" htmlFor="ddimerAcknowledged">
            <input id="ddimerAcknowledged" type="checkbox" checked={draft.ddimerAcknowledged} onChange={(event) => onChange({ ddimerAcknowledged: event.target.checked })} />
            <span>Acknowledge mismatch</span>
          </label>
          {errors.ddimerAcknowledged ? <p className="mt-2 text-sm text-rose-700">{errors.ddimerAcknowledged}</p> : null}
        </div>
      ) : null}
    </div>
  );
}

function renderStep(
  currentStep: number,
  draft: NewCaseDraft,
  errors: FieldErrors,
  onChange: (next: Partial<NewCaseDraft>) => void,
) {
  switch (currentStep) {
    case 0:
      return <StepOne draft={draft} errors={errors} onChange={onChange} />;
    case 1:
      return <StepTwo draft={draft} onChange={onChange} />;
    case 2:
      return <StepThree draft={draft} errors={errors} onChange={onChange} />;
    case 3:
      return <StepFour draft={draft} errors={errors} onChange={onChange} />;
    default:
      return null;
  }
}

export function NewCaseWizard() {
  const router = useRouter();
  const [draft, setDraft] = useState(blankNewCaseDraft);
  const [currentStep, setCurrentStep] = useState(0);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const savedDraft = window.localStorage.getItem(draftStorageKey);
    if (!savedDraft) {
      setDraft(blankNewCaseDraft);
      return;
    }

    try {
      const parsed = JSON.parse(savedDraft) as NewCaseDraft;
      setDraft({ ...blankNewCaseDraft, ...parsed });
    } catch {
      window.localStorage.removeItem(draftStorageKey);
      setDraft(blankNewCaseDraft);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(draftStorageKey, JSON.stringify(draft));
  }, [draft]);

  const activeStep = useMemo(() => steps[currentStep], [currentStep]);

  const updateDraft = (next: Partial<NewCaseDraft>) => {
    setDraft((previous) => ({ ...previous, ...next }));
    setFieldErrors({});
    setSubmitError(null);
  };

  const goNext = () => {
    const errors = getStepErrors(currentStep, draft);
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    setCurrentStep((previous) => Math.min(previous + 1, steps.length - 1));
  };

  const goPrevious = () => {
    setCurrentStep((previous) => Math.max(previous - 1, 0));
    setFieldErrors({});
  };

  const saveDraft = () => {
    window.localStorage.setItem(draftStorageKey, JSON.stringify(draft));
  };

  const submit = async () => {
    const errors = getStepErrors(currentStep, draft);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const payload = buildCreateCasePayload(draft);
      const response = await fetch('/api/cases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Create case failed with status ${response.status}`);
      }

      const body = (await response.json()) as { data?: { id?: string } };
      const id = body.data?.id;

      window.localStorage.removeItem(draftStorageKey);

      if (id) {
        router.push(`/cases/${id}`);
        router.refresh();
        return;
      }

      router.push('/cases');
      router.refresh();
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Unable to create case');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-950">New Case Intake</h1>
        <p className="mt-2 text-sm text-slate-600">
          Multi-step capture of identifiers, context, specimen metadata, and initial assays. Draft progress is
          saved locally for resume.
        </p>
        <p className="mt-2 text-sm text-sky-700">
          Form starts blank by default. Use sample data when you need a quick validation scenario.
        </p>
      </section>

      <Stepper currentStep={currentStep} />

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-slate-950">{activeStep.title}</h2>
          <p className="mt-2 text-sm text-slate-600">{activeStep.description}</p>
        </div>

        {renderStep(currentStep, draft, fieldErrors, updateDraft)}

        {submitError ? (
          <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800" role="alert">
            {submitError}
          </div>
        ) : null}
      </section>

      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={goPrevious} disabled={currentStep === 0} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 disabled:opacity-50">
            Previous
          </button>
          {currentStep < steps.length - 1 ? (
            <button type="button" onClick={goNext} className="rounded-xl bg-sky-700 px-4 py-2 text-sm font-medium text-white">
              Next
            </button>
          ) : (
            <button type="button" onClick={submit} disabled={isSubmitting} className="rounded-xl bg-sky-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
              {isSubmitting ? 'Creating…' : 'Create case'}
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={saveDraft} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700">
            Save draft
          </button>
          <button
            type="button"
            onClick={() => {
              setDraft(buildSampleNewCaseDraft());
              setCurrentStep(0);
              setFieldErrors({});
              setSubmitError(null);
            }}
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
          >
            Use sample data (unique name)
          </button>
          <button
            type="button"
            onClick={() => {
              window.localStorage.removeItem(draftStorageKey);
              setDraft(blankNewCaseDraft);
              setCurrentStep(0);
              setFieldErrors({});
              setSubmitError(null);
            }}
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
          >
            Load blank form
          </button>
        </div>
      </section>
    </div>
  );
}
