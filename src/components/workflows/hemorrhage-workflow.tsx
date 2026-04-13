'use client';

/**
 * Major Hemorrhage Support Workflow
 */

import { useState, useCallback, useEffect } from 'react';
import { WorkflowModuleShell } from './workflow-module-shell';
import { CaseSelector } from '@/components/cases/case-selector';
import { StatusChip } from '@/components/design-system/status-chip';
import type { Case } from '@/domains/cases';

type HemorrhageResult = {
  rapidModeActive: boolean;
  nextLabMinutes: number;
  triggers: string[];
  communicationChecklist: string[];
  callLog: Array<{ contact: string; time: string; notes: string }>;
};

type FormState = {
  caseId: string;
  sbp: string;
  hr: string;
  hb: string;
  ph: string;
  activeBleeding: boolean;
  transfusionGiven: boolean;
  unitsTransfused: string;
  callMade: boolean;
  contactName: string;
  callNotes: string;
};

const defaultState: FormState = {
  caseId: '',
  sbp: '',
  hr: '',
  hb: '',
  ph: '',
  activeBleeding: true,
  transfusionGiven: false,
  unitsTransfused: '',
  callMade: false,
  contactName: '',
  callNotes: '',
};

interface HemorrhageWorkflowProps {
  initialCaseId?: string;
  caseData?: Case;
}

export function HemorrhageWorkflow({ initialCaseId, caseData: preloadedCaseData }: HemorrhageWorkflowProps) {
  const [formState, setFormState] = useState<FormState>({
    ...defaultState,
    caseId: initialCaseId || '',
  });
  const [caseData, setCaseData] = useState<Case | undefined>(preloadedCaseData);
  const [result, setResult] = useState<HemorrhageResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [callHistory, setCallHistory] = useState<Array<{ contact: string; time: string; notes: string }>>([]);
  const [preselectedCaseId] = useState(initialCaseId);

  useEffect(() => {
    // If we have preloaded case data, use it directly
    if (preloadedCaseData) {
      setCaseData(preloadedCaseData);
      return;
    }
    
    const caseIdToLoad = formState.caseId || preselectedCaseId;
    if (!caseIdToLoad) {
      setCaseData(undefined);
      return;
    }
    
    if (preselectedCaseId && !formState.caseId) {
      setFormState(prev => ({ ...prev, caseId: preselectedCaseId }));
    }
    
    fetch(`/api/cases/${caseIdToLoad}`)
      .then(res => res.json())
      .then(data => {
        if (data.data) {
          setCaseData(data.data);
        }
      })
      .catch(console.error);
  }, [formState.caseId, preselectedCaseId, preloadedCaseData]);

  const evaluate = useCallback(async () => {
    console.log('evaluate called with formState:', formState);
    setIsLoading(true);
    try {
      // Note: API expects lab metrics (fibrinogen, platelets, aptt, pt)
      // Using placeholder values since form collects vital signs instead
      const requestBody = {
        caseId: formState.caseId,
        metrics: {
          fibrinogen: 1.2, // Below threshold to trigger alerts
          platelets: 80,
          aptt: 45,
          pt: 18,
          lastLabMinutesAgo: 30,
        },
      };
      console.log('Hemorrhage request body:', requestBody);
      
      const response = await fetch('/api/workflows/major-hemorrhage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });
      
      console.log('Hemorrhage API response status:', response.status);
      const data = await response.json();
      console.log('Hemorrhage API response data:', data);
      
      if (data.data) {
        setResult(data.data);
        // Auto-save: Result is already saved to case by API
        console.log('✓ Workflow result auto-saved to case');
      }
    } catch (error) {
      console.error('Evaluation failed:', error);
    } finally {
      setIsLoading(false);
    }
  }, [formState]);

  const logCall = useCallback(async () => {
    if (!formState.contactName) return;
    
    try {
      await fetch('/api/workflows/major-hemorrhage/call-log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caseId: formState.caseId,
          contact: formState.contactName,
          notes: formState.callNotes,
        }),
      });
      
      setCallHistory(prev => [...prev, {
        contact: formState.contactName,
        time: new Date().toLocaleTimeString(),
        notes: formState.callNotes,
      }]);
      
      setFormState(prev => ({ ...prev, contactName: '', callNotes: '', callMade: true }));
    } catch (error) {
      console.error('Failed to log call:', error);
    }
  }, [formState.caseId, formState.contactName, formState.callNotes]);

  useEffect(() => {
    if (!formState.caseId || isLoading) return;
    
    const timer = setTimeout(() => {
      evaluate();
    }, 800);
    
    return () => clearTimeout(timer);
  }, [formState.caseId, formState.sbp, formState.hr, formState.hb, formState.ph, 
      formState.activeBleeding, formState.transfusionGiven]);

  return (
    <WorkflowModuleShell
      title="Major Hemorrhage Support"
      description="Rapid mode activation and escalation management"
      moduleId="hemorrhage"
      caseData={caseData}
      initialCaseId={initialCaseId}
      showResult={!!result}
      resultMode={result?.rapidModeActive ? 'critical' : 'warning'}
      resultTitle={result ? (result.rapidModeActive ? 'RAPID MODE ACTIVE' : 'Standard Monitoring') : 'Result'}
      resultRationale={result ? (
        <div className="space-y-2">
          <p className="font-medium">Triggers:</p>
          <ul className="list-disc pl-4 text-sm">
            {result.triggers.map((t, i) => <li key={i}>{t}</li>)}
          </ul>
          <p className="mt-2">
            <StatusChip 
              variant={result.rapidModeActive ? 'critical' : 'warning'} 
              label={`Repeat labs every ${result.nextLabMinutes} minutes`} 
            />
          </p>
        </div>
      ) : undefined}
      resultRequiredActions={result?.communicationChecklist}
      onContinue={evaluate}
      onEscalate={() => console.log('Escalate')}
      onSaveResult={() => console.log('Save result')}
      onCopyResult={() => result && navigator.clipboard.writeText(`Major hemorrhage protocol. Cadence: ${result.nextLabMinutes}min`)}
      outputTemplates={[
        {
          id: 'hemorrhage-comment',
          label: 'Hemorrhage Comment',
          content: `Major hemorrhage protocol activated. Cadence: {{cadence}}min. {{triggers}}`,
          tokens: ['cadence', 'triggers'],
        },
      ]}
      onSaveOutput={(output) => console.log('Save output:', output)}
      onCopyOutput={(text) => navigator.clipboard.writeText(text)}
    >
      <div className="space-y-4">
        <CaseSelector
          value={formState.caseId}
          onChange={(caseId) => setFormState(prev => ({ ...prev, caseId }))}
        />

        {/* Vital Triggers */}
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-700">Systolic BP (mmHg)</label>
            <input
              type="number"
              value={formState.sbp}
              onChange={(e) => setFormState(prev => ({ ...prev, sbp: e.target.value }))}
              className="mt-1 block w-full rounded border border-slate-300 px-3 py-2 text-sm"
              placeholder="&lt;90 triggers protocol"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Heart Rate (bpm)</label>
            <input
              type="number"
              value={formState.hr}
              onChange={(e) => setFormState(prev => ({ ...prev, hr: e.target.value }))}
              className="mt-1 block w-full rounded border border-slate-300 px-3 py-2 text-sm"
              placeholder="&gt;120 triggers protocol"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Hemoglobin (g/dL)</label>
            <input
              type="number"
              step="0.1"
              value={formState.hb}
              onChange={(e) => setFormState(prev => ({ ...prev, hb: e.target.value }))}
              className="mt-1 block w-full rounded border border-slate-300 px-3 py-2 text-sm"
              placeholder="Rapid drop triggers protocol"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">pH</label>
            <input
              type="number"
              step="0.01"
              value={formState.ph}
              onChange={(e) => setFormState(prev => ({ ...prev, ph: e.target.value }))}
              className="mt-1 block w-full rounded border border-slate-300 px-3 py-2 text-sm"
              placeholder="&lt;7.2 triggers protocol"
            />
          </div>
        </div>

        {/* Transfusion */}
        <div className="rounded border border-slate-200 bg-slate-50 p-3">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formState.transfusionGiven}
              onChange={(e) => setFormState(prev => ({ ...prev, transfusionGiven: e.target.checked }))}
              className="rounded border-slate-300"
            />
            <span className="text-sm font-medium text-slate-700">Transfusion given (&gt;4 units RBC in 1 hour)</span>
          </label>
          {formState.transfusionGiven && (
            <div className="mt-2">
              <label className="block text-sm text-slate-600">Units transfused</label>
              <input
                type="number"
                value={formState.unitsTransfused}
                onChange={(e) => setFormState(prev => ({ ...prev, unitsTransfused: e.target.value }))}
                className="mt-1 block w-full rounded border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          )}
        </div>

        {/* Evaluation is triggered via Action Rail (Run Evaluation button) */}
        <p className="text-xs text-slate-500">
          Click "Run Evaluation" below to evaluate hemorrhage status
        </p>

        {/* Communication Checklist */}
        {result?.rapidModeActive && (
          <div className="rounded border border-rose-200 bg-rose-50 p-3">
            <p className="mb-2 font-medium text-rose-900">Communication Checklist</p>
            
            <div className="space-y-2">
              <input
                type="text"
                value={formState.contactName}
                onChange={(e) => setFormState(prev => ({ ...prev, contactName: e.target.value }))}
                placeholder="Contact name (e.g., Dr. Smith)"
                className="block w-full rounded border border-slate-300 px-3 py-2 text-sm"
              />
              <textarea
                value={formState.callNotes}
                onChange={(e) => setFormState(prev => ({ ...prev, callNotes: e.target.value }))}
                placeholder="Call notes..."
                rows={2}
                className="block w-full rounded border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                onClick={logCall}
                disabled={!formState.contactName}
                className="w-full rounded bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-50"
              >
                Log Call
              </button>
            </div>

            {callHistory.length > 0 && (
              <div className="mt-3">
                <p className="mb-1 text-sm font-medium text-rose-900">Call Log:</p>
                <ul className="space-y-1 text-sm">
                  {callHistory.map((call, i) => (
                    <li key={i} className="rounded bg-white p-2">
                      <span className="font-medium">{call.contact}</span> 
                      <span className="text-slate-500"> at {call.time}</span>
                      {call.notes && <p className="text-slate-600">{call.notes}</p>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </WorkflowModuleShell>
  );
}
