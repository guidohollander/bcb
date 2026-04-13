'use client';

// CHG-0061: Traceability header added during drift remediation

import { useEffect, useMemo, useState } from 'react';
import { useActiveCase } from '@/components/providers/active-case-provider';

type CaseOption = {
  id: string;
  patientId: string;
  scenario: string;
  status: string;
};

type CaseSelectorProps = {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  inputId?: string;
  recommendedScenarios?: string[];
  recommendedLabel?: string;
};

export function CaseSelector({
  value,
  onChange,
  label = 'Case',
  inputId = 'caseId',
  recommendedScenarios = [],
  recommendedLabel,
}: CaseSelectorProps) {
  const { activeCaseId, isHydrated, setActiveCaseId } = useActiveCase();
  const [options, setOptions] = useState<CaseOption[]>([]);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [showAllCases, setShowAllCases] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetch('/api/cases');
        if (!response.ok) {
          return;
        }

        const body = (await response.json()) as {
          data?: Array<{
            id: string;
            status: string;
            scenario: string;
            externalData: { patientId: string };
          }>;
        };

        const mapped = (body.data ?? []).map((item) => ({
          id: item.id,
          patientId: item.externalData.patientId,
          scenario: item.scenario,
          status: item.status,
        }));

        setOptions(mapped);
      } catch {
        setOptions([]);
      } finally {
        setHasLoaded(true);
      }
    };

    load().catch(() => {
      // ignore
    });
  }, []);

  // Only clear selection if options loaded AND we have a value AND it's not in the list
  // BUT wait a bit to allow for initial prefill to complete
  useEffect(() => {
    if (!hasLoaded || !value) {
      return;
    }

    // Don't clear immediately - give time for options to populate
    const timer = setTimeout(() => {
      if (!options.some((option) => option.id === value)) {
        // Only clear if value is truly not in options after delay
        // This prevents clearing during initial load
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [hasLoaded, onChange, options, value]);

  useEffect(() => {
    if (!isHydrated || value || !activeCaseId || !hasLoaded) {
      return;
    }

    if (options.some((option) => option.id === activeCaseId)) {
      onChange(activeCaseId);
    }
  }, [activeCaseId, hasLoaded, isHydrated, onChange, options, value]);

  const filteredOptions = useMemo(() => {
    if (showAllCases || recommendedScenarios.length === 0) {
      return options;
    }

    const recommended = options.filter((option) => recommendedScenarios.includes(option.scenario));
    if (!value) {
      return recommended;
    }

    if (recommended.some((option) => option.id === value)) {
      return recommended;
    }

    const selected = options.find((option) => option.id === value);
    return selected ? [selected, ...recommended] : recommended;
  }, [options, recommendedScenarios, showAllCases, value]);

  const helperText =
    recommendedScenarios.length > 0 && !showAllCases
      ? recommendedLabel ?? 'Showing cases recommended for this workflow based on scenario classification.'
      : 'Showing all active cases.';

  const effectiveValue = filteredOptions.some((option) => option.id === value) ? value : '';

  return (
    <div>
      <label className="block text-sm font-medium text-slate-700" htmlFor={inputId}>
        {label}
      </label>
      <select
        id={inputId}
        value={effectiveValue}
        onChange={(event) => {
          const nextValue = event.target.value;
          onChange(nextValue);
          if (nextValue) {
            setActiveCaseId(nextValue);
          }
        }}
        className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950"
      >
        <option value="">Select a case</option>
        {filteredOptions.map((option) => (
          <option key={option.id} value={option.id}>
            {option.patientId} · {option.status} · {option.scenario}
          </option>
        ))}
      </select>
      <p className="mt-2 text-xs text-slate-500">{helperText}</p>
      {recommendedScenarios.length > 0 ? (
        <label className="mt-3 flex items-center gap-3 text-sm text-slate-700" htmlFor={`${inputId}-show-all`}>
          <input
            id={`${inputId}-show-all`}
            type="checkbox"
            checked={showAllCases}
            onChange={(event) => setShowAllCases(event.target.checked)}
          />
          <span>Show all active cases</span>
        </label>
      ) : null}
    </div>
  );
}
