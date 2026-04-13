'use client';

// CHG-0061: Traceability header added during drift remediation

import { useEffect, useState } from 'react';
import { defaultAppConfig, type AppConfig } from '@/lib/config/types';
import { useRole } from '@/components/providers/role-provider';
import { useFeedback } from '@/components/providers/feedback-provider';

export function ConfigEditor() {
  const { role, isHydrated } = useRole();
  const { addToast } = useFeedback();
  const [config, setConfig] = useState<AppConfig>(defaultAppConfig);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    const load = async () => {
      try {
        const response = await fetch('/api/config', {
          headers: { 'x-app-role': role },
        });
        if (!response.ok) {
          throw new Error(`Config load failed with status ${response.status}`);
        }
        const body = (await response.json()) as { data?: AppConfig };
        setConfig(body.data ?? defaultAppConfig);
      } catch (error) {
        addToast({
          title: 'Unable to load config',
          description: error instanceof Error ? error.message : 'Unknown error',
          tone: 'error',
        });
      } finally {
        setLoading(false);
      }
    };

    setLoading(true);
    load().catch(() => {
      // handled in load()
    });
  }, [addToast, isHydrated, role]);

  const save = async () => {
    const response = await fetch('/api/config', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-app-role': role,
      },
      body: JSON.stringify(config),
    });

    if (!response.ok) {
      addToast({
        title: 'Unable to save config',
        description: `Status ${response.status}`,
        tone: 'error',
      });
      return;
    }

    addToast({
      title: 'Config saved',
      description: 'Protocol version and assay notes updated.',
      tone: 'success',
    });
  };

  if (loading) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-950">Config</h1>
        <p className="mt-2 text-sm text-slate-600">Loading configuration…</p>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-950">Config</h1>
        <p className="mt-2 text-sm text-slate-600">Admin editor for protocol versions, thresholds, and assay notes.</p>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <label className="block text-sm font-medium text-slate-700" htmlFor="protocolVersion">
          Protocol version
          <input
            id="protocolVersion"
            value={config.protocolVersion}
            onChange={(event) => setConfig({ ...config, protocolVersion: event.target.value })}
            className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-950"
          />
        </label>

        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {Object.entries(config.thresholds).map(([key, value]) => (
            <label key={key} className="block text-sm font-medium text-slate-700" htmlFor={`threshold-${key}`}>
              {key}
              <input
                id={`threshold-${key}`}
                type="number"
                value={value}
                onChange={(event) =>
                  setConfig({
                    ...config,
                    thresholds: {
                      ...config.thresholds,
                      [key]: Number(event.target.value),
                    },
                  })
                }
                className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-950"
              />
            </label>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-950">Assay and platform notes</h2>
        <div className="mt-4 space-y-4">
          {config.assayNotes.map((note, index) => (
            <div key={`${note.assay}-${note.note}`} className="rounded-xl border border-slate-200 p-4">
              <label className="block text-sm font-medium text-slate-700" htmlFor={`assay-${index}`}>
                Assay
                <input
                  id={`assay-${note.assay}`}
                  value={note.assay}
                  onChange={(event) => {
                    const next = config.assayNotes.map((item) => (item.assay === note.assay ? { ...note, assay: event.target.value } : item));
                    setConfig({ ...config, assayNotes: next });
                  }}
                  className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-950"
                />
              </label>
              <label className="mt-4 block text-sm font-medium text-slate-700" htmlFor={`note-${note.assay}`}>
                Note
                <textarea
                  id={`note-${note.assay}`}
                  value={note.note}
                  onChange={(event) => {
                    const next = config.assayNotes.map((item) => (item.assay === note.assay ? { ...note, note: event.target.value } : item));
                    setConfig({ ...config, assayNotes: next });
                  }}
                  className="mt-2 min-h-24 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-950"
                />
              </label>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <button type="button" onClick={save} className="rounded-xl bg-sky-700 px-4 py-2 text-sm font-medium text-white">
          Save config
        </button>
      </section>
    </div>
  );
}
