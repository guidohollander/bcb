'use client';

/**
 * Specimen Integrity Triage Workflow
 * Module order: PageHeader, CaseContextBanner, InputPanel, ActionBar, ClinicalResultPanel, StandardizedOutputPanel, NextWorkflowPanel
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import { WorkflowModuleShell } from './workflow-module-shell';
import { CaseSelector } from '@/components/cases/case-selector';
import type { Case } from '@/domains/cases';

type TriageResult = {
  decision: 'ACCEPT' | 'HOLD_REVIEW' | 'RECOLLECT';
  reasons: string[];
  nextActions?: string[];
  recommendations?: string[];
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
  transportMinutes: '30',
  overrideEnabled: false,
  overrideRationale: '',
};

interface SpecimenTriageWorkflowProps {
  initialCaseId?: string;
  caseData?: Case;
}

export function SpecimenTriageWorkflow({ initialCaseId, caseData: preloadedCaseData }: SpecimenTriageWorkflowProps) {
  const [formState, setFormState] = useState<FormState>({
    ...defaultState,
    caseId: initialCaseId || '',
  });
  const [caseData, setCaseData] = useState<Case | undefined>(preloadedCaseData);
  const [result, setResult] = useState<TriageResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  // Track initial case separately to prevent CaseSelector from clearing it
  const [preselectedCaseId] = useState(initialCaseId);

  // Load case data when caseId changes (only if not preloaded)
  useEffect(() => {
    // If we have preloaded case data, use it directly
    if (preloadedCaseData) {
      setCaseData(preloadedCaseData);
      // Prefill from preloaded case data
      const specimen = preloadedCaseData.externalData?.specimen;
      if (specimen) {
        setFormState(prev => ({
          ...prev,
          tubeType: specimen.tubeType?.toLowerCase().includes('citrate') ? 'citrate' : 'other',
          fillPercentage: String(specimen.fillPercentage || 100),
          lineDraw: specimen.lineDraw || false,
          hemolysis: specimen.hemolysis || false,
          clotsObserved: specimen.clotsObserved || false,
          highHematocrit: specimen.highHematocritFlag || false,
          transportMinutes: String(specimen.transportMinutes || 30),
        }));
      }
      // Load existing workflow result if available
      const existingResult = preloadedCaseData.workflows?.specimenIntegrity;
      if (existingResult) {
        setResult({
          decision: existingResult.decision as 'ACCEPT' | 'HOLD_REVIEW' | 'RECOLLECT',
          reasons: existingResult.reasons || [],
          nextActions: existingResult.recommendations || [],
        });
      }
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
          // Prefill from case data
          const specimen = data.data.externalData?.specimen;
          if (specimen) {
            setFormState(prev => ({
              ...prev,
              tubeType: specimen.tubeType?.toLowerCase().includes('citrate') ? 'citrate' : 'other',
              fillPercentage: String(specimen.fillPercentage || 100),
              lineDraw: specimen.lineDraw || false,
              hemolysis: specimen.hemolysis || false,
              clotsObserved: specimen.clotsObserved || false,
              highHematocrit: specimen.highHematocritFlag || false,
              transportMinutes: String(specimen.transportMinutes || 30),
            }));
          }
        }
      })
      .catch(console.error);
  }, [formState.caseId, preselectedCaseId, preloadedCaseData]);

  const runTriage = useCallback(async () => {
    console.log('runTriage called with formState:', formState);
    setIsLoading(true);
    try {
      const requestBody = {
        caseId: formState.caseId,
        input: {
          tubeType: formState.tubeType,
          fillPercentage: Number(formState.fillPercentage),
          lineDraw: formState.lineDraw,
          hemolysis: formState.hemolysis,
          clotsObserved: formState.clotsObserved,
          highHematocrit: formState.highHematocrit,
          transportMinutes: Number(formState.transportMinutes),
        },
        override: formState.overrideEnabled ? {
          rationale: formState.overrideRationale,
        } : undefined,
      };
      console.log('Triage request body:', requestBody);
      
      const response = await fetch('/api/workflows/specimen-integrity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });
      
      console.log('Triage API response status:', response.status);
      const data = await response.json();
      console.log('Triage API response data:', data);
      if (data.data) {
        setResult(data.data);
        // Auto-save: Result is already saved to case by API
        console.log('✓ Workflow result auto-saved to case');
      }
    } catch (error) {
      console.error('Triage failed:', error);
    } finally {
      setIsLoading(false);
    }
  }, [formState]);

  // Auto-evaluate when form has sufficient data (debounced)
  useEffect(() => {
    if (!formState.caseId || isLoading) return;
    
    const timer = setTimeout(() => {
      runTriage();
    }, 800);
    
    return () => clearTimeout(timer);
  }, [formState.caseId, formState.tubeType, formState.fillPercentage, formState.lineDraw, 
      formState.hemolysis, formState.clotsObserved, formState.highHematocrit, 
      formState.transportMinutes, formState.overrideEnabled]);

  const getResultMode = (): 'success' | 'warning' | 'critical' => {
    if (!result) return 'success';
    switch (result.decision) {
      case 'ACCEPT': return 'success';
      case 'HOLD_REVIEW': return 'warning';
      case 'RECOLLECT': return 'critical';
      default: return 'success';
    }
  };

  return (
    <WorkflowModuleShell
      title="Specimen Integrity Triage"
      description="Run specimen quality gates and record triage outcomes"
      moduleId="specimen_integrity"
      caseData={caseData}
      initialCaseId={initialCaseId}
      showResult={!!result}
      resultMode={getResultMode()}
      resultTitle={result ? `Decision: ${result.decision?.replace(/_/g, ' ') ?? result.decision}` : 'Result'}
      resultRationale={result ? (
        <div className="space-y-2">
          <p className="font-medium">Reasons:</p>
          <ul className="list-disc pl-4">
            {result.reasons.map((reason, i) => (
              <li key={i}>{reason}</li>
            ))}
          </ul>
        </div>
      ) : undefined}
      resultNextActions={result?.nextActions}
      resultStandardizedComment={result ? `Specimen ${result.decision?.toLowerCase()?.replace(/_/g, ' ') ?? result.decision}: ${result.reasons.join(', ')}` : undefined}
      onContinue={runTriage}
      onSaveResult={() => console.log('Save result')}
      onCopyResult={() => result && navigator.clipboard.writeText(`Specimen ${result.decision}: ${result.reasons.join(', ')}`)}
      nextWorkflowHref="/workflows/screening"
      nextWorkflowLabel="Screening Interpretation"
      isNextWorkflowAvailable={!!result && result.decision === 'ACCEPT'}
      outputTemplates={[
        {
          id: 'specimen-comment',
          label: 'Specimen Comment',
          content: `Specimen {{decision}}: {{reasons}}`,
          tokens: ['decision', 'reasons'],
        },
      ]}
      onSaveOutput={(output) => console.log('Save output:', output)}
      onCopyOutput={(text) => navigator.clipboard.writeText(text)}
    >
      {/* Input Panel Content */}
      <div className="space-y-4">
        {/* Case Selector */}
        <div>
          <CaseSelector
            value={formState.caseId}
            onChange={(caseId) => setFormState(prev => ({ ...prev, caseId }))}
          />
        </div>

        {/* Sample Facts Input */}
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-700">Tube Type</label>
            <select
              value={formState.tubeType}
              onChange={(e) => setFormState(prev => ({ ...prev, tubeType: e.target.value as any }))}
              className="mt-1 block w-full rounded border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="citrate">Citrate (blue top)</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Fill Percentage</label>
            <input
              type="number"
              min="0"
              max="100"
              value={formState.fillPercentage}
              onChange={(e) => setFormState(prev => ({ ...prev, fillPercentage: e.target.value }))}
              className="mt-1 block w-full rounded border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Transport Minutes</label>
            <input
              type="number"
              value={formState.transportMinutes}
              onChange={(e) => setFormState(prev => ({ ...prev, transportMinutes: e.target.value }))}
              className="mt-1 block w-full rounded border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        {/* Risk Flags */}
        <div>
          <p className="mb-2 text-sm font-medium text-slate-700">Risk Flags</p>
          <div className="flex flex-wrap gap-3">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formState.lineDraw}
                onChange={(e) => setFormState(prev => ({ ...prev, lineDraw: e.target.checked }))}
                className="rounded border-slate-300"
              />
              <span className="text-sm">Line draw</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formState.hemolysis}
                onChange={(e) => setFormState(prev => ({ ...prev, hemolysis: e.target.checked }))}
                className="rounded border-slate-300"
              />
              <span className="text-sm">Hemolysis</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formState.clotsObserved}
                onChange={(e) => setFormState(prev => ({ ...prev, clotsObserved: e.target.checked }))}
                className="rounded border-slate-300"
              />
              <span className="text-sm">Clots observed</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formState.highHematocrit}
                onChange={(e) => setFormState(prev => ({ ...prev, highHematocrit: e.target.checked }))}
                className="rounded border-slate-300"
              />
              <span className="text-sm">High hematocrit</span>
            </label>
          </div>
        </div>

        {/* Override Panel */}
        <div className="rounded border border-slate-200 bg-slate-50 p-3">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formState.overrideEnabled}
              onChange={(e) => setFormState(prev => ({ ...prev, overrideEnabled: e.target.checked }))}
              className="rounded border-slate-300"
            />
            <span className="text-sm font-medium text-slate-700">Enable Override</span>
          </label>
          {formState.overrideEnabled && (
            <div className="mt-2">
              <label className="block text-sm text-slate-600">Override Rationale</label>
              <textarea
                value={formState.overrideRationale}
                onChange={(e) => setFormState(prev => ({ ...prev, overrideRationale: e.target.value }))}
                className="mt-1 block w-full rounded border border-slate-300 px-3 py-2 text-sm"
                rows={2}
                placeholder="Enter rationale for override..."
              />
            </div>
          )}
        </div>

        {/* Evaluation is triggered via Action Rail (Run Evaluation button) */}
        <p className="text-xs text-slate-500">
          Click "Run Evaluation" below to run specimen triage
        </p>
      </div>
    </WorkflowModuleShell>
  );
}
