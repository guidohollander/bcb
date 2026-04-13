'use client';

/**
 * Clinical Config Editor - Compact admin workspace
 * ConfigMetaBar, ThresholdGroupsPanel, AssayPlatformNotesPanel
 */

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { PageHeader } from '@/components/design-system/page-header';
import { defaultAppConfig, type AppConfig } from '@/lib/config/types';
import { useRole } from '@/components/providers/role-provider';
import { useFeedback } from '@/components/providers/feedback-provider';

function ConfigMetaBar({ 
  protocolVersion, 
  lastModified 
}: { 
  protocolVersion: string; 
  lastModified?: string 
}) {
  return (
    <div className="flex flex-wrap items-center gap-4 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">
      <div className="flex items-center gap-2">
        <span className="text-slate-500">Protocol:</span>
        <span className="font-medium text-slate-900">{protocolVersion}</span>
      </div>
      {lastModified && (
        <div className="flex items-center gap-2">
          <span className="text-slate-500">Modified:</span>
          <span className="text-slate-700">{lastModified}</span>
        </div>
      )}
    </div>
  );
}

function ThresholdGroupsPanel({ 
  thresholds, 
  onChange 
}: { 
  thresholds: AppConfig['thresholds']; 
  onChange: (thresholds: AppConfig['thresholds']) => void;
}) {
  const thresholdGroups = {
    'Screening': ['ptUpperLimit', 'apttUpperLimit'],
    'DIC Scoring': ['dicPlateletLow', 'dicPlateletVeryLow', 'dicPtProlonged', 'dicPtVeryProlonged', 'dicFibrinogenLow'],
    'Alerts': ['criticalValueThreshold'],
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <h3 className="mb-3 text-sm font-semibold text-slate-800">Threshold Groups</h3>
      
      <div className="space-y-4">
        {Object.entries(thresholdGroups).map(([groupName, keys]) => (
          <div key={groupName} className="rounded border border-slate-100 bg-slate-50 p-3">
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">{groupName}</p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {keys.filter(key => thresholds[key as keyof typeof thresholds] !== undefined).map((key) => (
                <label key={key} className="block text-sm">
                  <span className="text-slate-600">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                  <input
                    type="number"
                    step="0.1"
                    value={thresholds[key as keyof typeof thresholds]}
                    onChange={(e) =>
                      onChange({
                        ...thresholds,
                        [key]: Number(e.target.value),
                      })
                    }
                    className="mt-1 block w-full rounded border border-slate-300 px-2 py-1 text-sm focus:border-sky-500 focus:outline-none"
                  />
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AssayPlatformNotesPanel({ 
  notes, 
  onChange 
}: { 
  notes: AppConfig['assayNotes']; 
  onChange: (notes: AppConfig['assayNotes']) => void;
}) {
  const addNote = () => {
    onChange([...notes, { assay: 'New Assay', note: '' }]);
  };

  const removeNote = (index: number) => {
    onChange(notes.filter((_, i) => i !== index));
  };

  const updateNote = (index: number, field: 'assay' | 'note', value: string) => {
    onChange(notes.map((n, i) => i === index ? { ...n, [field]: value } : n));
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-800">Assay & Platform Notes</h3>
        <button
          onClick={addNote}
          className="rounded border border-slate-300 px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
        >
          + Add Note
        </button>
      </div>

      <div className="space-y-2">
        {notes.map((note, index) => (
          <div key={index} className="flex items-start gap-2">
            <input
              type="text"
              value={note.assay}
              onChange={(e) => updateNote(index, 'assay', e.target.value)}
              placeholder="Assay name"
              className="w-32 rounded border border-slate-300 px-2 py-1 text-sm focus:border-sky-500 focus:outline-none"
            />
            <input
              type="text"
              value={note.note}
              onChange={(e) => updateNote(index, 'note', e.target.value)}
              placeholder="Note text"
              className="flex-1 rounded border border-slate-300 px-2 py-1 text-sm focus:border-sky-500 focus:outline-none"
            />
            <button
              onClick={() => removeNote(index)}
              className="rounded px-2 py-1 text-sm text-rose-600 hover:bg-rose-50"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ClinicalConfigEditor() {
  const { role, isHydrated } = useRole();
  const { addToast } = useFeedback();
  const [config, setConfig] = useState<AppConfig>(defaultAppConfig);
  const [loading, setLoading] = useState(true);
  const [lastSaved, setLastSaved] = useState<string>();

  useEffect(() => {
    if (!isHydrated) return;

    const load = async () => {
      try {
        const response = await fetch('/api/config', {
          headers: { 'x-app-role': role },
        });
        if (!response.ok) throw new Error(`Config load failed: ${response.status}`);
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
    load();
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

    setLastSaved(new Date().toLocaleString());
    addToast({
      title: 'Config saved',
      description: 'Protocol version and thresholds updated.',
      tone: 'success',
    });
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <PageHeader
          breadcrumbs={[{ label: 'Config', href: '/config' }]}
          title="Configuration"
          subtitle="Loading..."
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        breadcrumbs={[{ label: 'Config', href: '/config' }]}
        title="Configuration"
        subtitle="Protocol settings and clinical thresholds"
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/admin/simulator"
              className="inline-flex items-center gap-1.5 rounded-md border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-medium text-sky-700 transition hover:bg-sky-100 hover:text-sky-800"
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
              Open Simulator
            </Link>
            <button
              onClick={save}
              className="rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-800"
            >
              Save Changes
            </button>
          </div>
        }
      />

      <ConfigMetaBar 
        protocolVersion={config.protocolVersion} 
        lastModified={lastSaved}
      />

      <ThresholdGroupsPanel
        thresholds={config.thresholds}
        onChange={(thresholds) => setConfig({ ...config, thresholds })}
      />

      <AssayPlatformNotesPanel
        notes={config.assayNotes}
        onChange={(assayNotes) => setConfig({ ...config, assayNotes })}
      />
    </div>
  );
}
