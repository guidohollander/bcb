'use client';

// CHG-0061: Traceability header added during drift remediation

import { useState } from 'react';
import { calculateMixingStudy } from '@/lib/workflows/mixing-study';

export function MixingStudyPanel() {
  const [values, setValues] = useState({
    patientValue: '60',
    mixValue: '40',
    normalControl: '30',
    incubatedPatientValue: '70',
    incubatedMixValue: '55',
    incubatedNormalControl: '30',
    useRosnerIndex: true,
  });

  const result = calculateMixingStudy({
    patientValue: Number(values.patientValue),
    mixValue: Number(values.mixValue),
    normalControl: Number(values.normalControl),
    incubatedPatientValue: Number(values.incubatedPatientValue),
    incubatedMixValue: Number(values.incubatedMixValue),
    incubatedNormalControl: Number(values.incubatedNormalControl),
    useRosnerIndex: values.useRosnerIndex,
  });

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-950">Mixing study support</h2>
      <p className="mt-2 text-sm text-slate-600">Capture immediate and incubated values and compute percent correction or Rosner index.</p>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {[
          ['patientValue', 'Immediate patient'],
          ['mixValue', 'Immediate mix'],
          ['normalControl', 'Immediate normal'],
          ['incubatedPatientValue', 'Incubated patient'],
          ['incubatedMixValue', 'Incubated mix'],
          ['incubatedNormalControl', 'Incubated normal'],
        ].map(([key, label]) => (
          <label key={key} className="block text-sm font-medium text-slate-700" htmlFor={key}>
            {label}
            <input
              id={key}
              type="number"
              value={values[key as keyof typeof values] as string}
              onChange={(event) => setValues({ ...values, [key]: event.target.value })}
              className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-950"
            />
          </label>
        ))}
      </div>
      <label className="mt-4 flex items-center gap-3 text-sm text-slate-700" htmlFor="useRosnerIndex">
        <input
          id="useRosnerIndex"
          type="checkbox"
          checked={values.useRosnerIndex}
          onChange={(event) => setValues({ ...values, useRosnerIndex: event.target.checked })}
        />
        Calculate Rosner index
      </label>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
          <p className="font-medium text-slate-900">Immediate correction</p>
          <p className="mt-2">{result.immediatePercentCorrection}%</p>
        </div>
        <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
          <p className="font-medium text-slate-900">Incubated correction</p>
          <p className="mt-2">{result.incubatedPercentCorrection ?? 'N/A'}%</p>
        </div>
        <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
          <p className="font-medium text-slate-900">Rosner index</p>
          <p className="mt-2">{result.rosnerIndex ?? 'N/A'}</p>
        </div>
      </div>
    </section>
  );
}
