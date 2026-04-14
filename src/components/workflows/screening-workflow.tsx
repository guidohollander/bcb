'use client';

/**
 * Screening Interpretation Workflow
 * Pattern classification and reflex test suggestions
 */

import { useState, useCallback, useEffect } from 'react';
import { WorkflowModuleShell } from './workflow-module-shell';
import { MixingStudyPanel } from './mixing-study-panel';
import { CaseSelector } from '@/components/cases/case-selector';
import type { Case } from '@/domains/cases';

// TKT-0090: Add confidence level to result
type ScreeningResult = {
  pattern: 'ISOLATED_APTT' | 'ISOLATED_PT' | 'BOTH_PROLONGED' | 'NORMAL' | 'UNINTERPRETABLE';
  confidenceLevel?: 'low' | 'moderate' | 'high';
  reasons: string[];
  prompts: Array<{ action: string; requires?: string[] }>;
};

type FormState = {
  caseId: string;
  ptValue: string;
  apttValue: string;
  ttValue: string;
  antiXaValue: string;
  hasAnticoagulant: boolean;
  anticoagulantType: 'NONE' | 'DOAC' | 'UFH' | 'LMWH' | 'WARFARIN' | 'UNKNOWN';
  mixingStudyDone: boolean;
  mixingStudyResult: 'corrected' | 'not_corrected' | '';
};

const defaultState: FormState = {
  caseId: '',
  ptValue: '',
  apttValue: '',
  ttValue: '',
  antiXaValue: '',
  hasAnticoagulant: false,
  anticoagulantType: 'NONE',
  mixingStudyDone: false,
  mixingStudyResult: '',
};

interface ScreeningWorkflowProps {
  initialCaseId?: string;
  caseData?: Case;
}

export function ScreeningWorkflow({ initialCaseId, caseData: preloadedCaseData }: ScreeningWorkflowProps) {
  const [formState, setFormState] = useState<FormState>({
    ...defaultState,
    caseId: initialCaseId || '',
  });
  const [caseData, setCaseData] = useState<Case | undefined>(preloadedCaseData);
  const [result, setResult] = useState<ScreeningResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [preselectedCaseId] = useState(initialCaseId);

  // Load case data
  useEffect(() => {
    // If we have preloaded case data, use it directly
    if (preloadedCaseData) {
      setCaseData(preloadedCaseData);
      const assays = preloadedCaseData.externalData?.assays;
      const anticoagulant = preloadedCaseData.externalData?.anticoagulant;
      setFormState(prev => ({
        ...prev,
        ptValue: assays?.ptInr?.value?.toString() || '',
        apttValue: assays?.aptt?.value?.toString() || '',
        ttValue: assays?.tt?.value?.toString() || '',
        antiXaValue: assays?.antiXa?.value?.toString() || '',
        hasAnticoagulant: anticoagulant?.type !== 'NONE',
        anticoagulantType: anticoagulant?.type === 'NONE' ? 'NONE' : 
          anticoagulant?.type?.includes('DOAC') ? 'DOAC' :
          anticoagulant?.type?.includes('UFH') ? 'UFH' :
          anticoagulant?.type?.includes('LMWH') ? 'LMWH' :
          anticoagulant?.type?.includes('WARFARIN') ? 'WARFARIN' : 'UNKNOWN',
      }));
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
          const assays = data.data.externalData?.assays;
          const anticoagulant = data.data.externalData?.anticoagulant;
          setFormState(prev => ({
            ...prev,
            ptValue: assays?.ptInr?.value?.toString() || '',
            apttValue: assays?.aptt?.value?.toString() || '',
            ttValue: assays?.tt?.value?.toString() || '',
            antiXaValue: assays?.antiXa?.value?.toString() || '',
            hasAnticoagulant: anticoagulant?.type !== 'NONE',
            anticoagulantType: anticoagulant?.type === 'NONE' ? 'NONE' : 
              anticoagulant?.type?.includes('DOAC') ? 'DOAC' :
              anticoagulant?.type?.includes('UFH') ? 'UFH' :
              anticoagulant?.type?.includes('LMWH') ? 'LMWH' :
              anticoagulant?.type?.includes('WARFARIN') ? 'WARFARIN' : 'UNKNOWN',
          }));
        }
      })
      .catch(console.error);
  }, [formState.caseId, preselectedCaseId, preloadedCaseData]);

  // Load existing workflow result if available
  useEffect(() => {
    if (caseData?.workflows?.screening) {
      const existing = caseData.workflows.screening;
      // Map from stored schema to component result type
      setResult({
        pattern: existing.pattern || 'UNINTERPRETABLE',
        reasons: [],
        prompts: existing.reflexActions?.map(action => ({
          action,
          rationale: existing.interpretation || '',
        })) || [],
      });
    }
  }, [caseData]);

  const runScreening = useCallback(async () => {
    console.log('runScreening called with formState:', formState);
    setIsLoading(true);
    try {
      const requestBody = {
        caseId: formState.caseId,
        input: {
          ptProlonged: Number(formState.ptValue) > 13,
          apttProlonged: Number(formState.apttValue) > 35,
          anticoagulant: formState.hasAnticoagulant ? formState.anticoagulantType : 'NONE',
          thrombinTimeAvailable: formState.ttValue !== '',
          antiXaAvailable: formState.antiXaValue !== '',
          mixingStudyImmediate: formState.mixingStudyResult === 'corrected',
          mixingStudyIncubated: false,
        },
      };
      console.log('Screening request body:', requestBody);
      
      const response = await fetch('/api/workflows/screening', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });
      
      console.log('Screening API response status:', response.status);
      const data = await response.json();
      console.log('Screening API response data:', data);
      
      if (data.data) {
        setResult(data.data);
        // Auto-save: Result is already saved to case by API
        console.log('✓ Workflow result auto-saved to case');
      }
    } catch (error) {
      console.error('Screening failed:', error);
    } finally {
      setIsLoading(false);
    }
  }, [formState]);

  const getResultMode = (): 'neutral' | 'warning' | 'critical' | 'success' => {
    if (!result) return 'neutral';
    switch (result.pattern) {
      case 'NORMAL': return 'success';
      case 'UNINTERPRETABLE': return 'warning';
      case 'BOTH_PROLONGED': return 'critical';
      case 'ISOLATED_APTT':
      case 'ISOLATED_PT': return 'warning';
      default: return 'neutral';
    }
  };

  const formatPattern = (pattern: string) => {
    return pattern.replace(/_/g, ' ').replace(/ISOLATED/g, 'Isolated').replace(/BOTH/g, 'Both').replace(/PROLONGED/g, 'Prolonged');
  };

  // Auto-evaluate when form has sufficient data (debounced)
  useEffect(() => {
    if (!formState.caseId || isLoading) return;
    if (!formState.ptValue || !formState.apttValue) return;
    
    const timer = setTimeout(() => {
      runScreening();
    }, 800);
    
    return () => clearTimeout(timer);
  }, [formState.caseId, formState.ptValue, formState.apttValue, formState.hasAnticoagulant, 
      formState.anticoagulantType, formState.ttValue, formState.antiXaValue, formState.mixingStudyResult]);

  return (
    <WorkflowModuleShell
      title="Screening Interpretation"
      description="Interpret PT/aPTT patterns and trigger reflex tests"
      moduleId="screening"
      caseData={caseData}
      initialCaseId={initialCaseId}
      showResult={!!result}
      resultMode={getResultMode()}
      resultTitle={result ? `Pattern: ${formatPattern(result.pattern)}` : 'Result'}
      resultConfidenceLevel={result?.confidenceLevel} // TKT-0090
      resultRationale={result ? (
        <div className="space-y-2">
          <p className="font-medium">Reasoning:</p>
          <ul className="list-disc pl-4">
            {result.reasons.map((reason, i) => (
              <li key={i}>{reason}</li>
            ))}
          </ul>
        </div>
      ) : undefined}
      resultNextActions={result?.prompts.map(p => p.action)}
      resultStandardizedComment={result ? `Screening shows ${formatPattern(result.pattern).toLowerCase()}. ${result.prompts.map(p => p.action).join(', ')}` : undefined}
      onContinue={runScreening}
      onSaveResult={() => console.log('✓ Workflow result saved to case')}
      onCopyResult={() => result && navigator.clipboard.writeText(`Pattern: ${result.pattern}`)}
      nextWorkflowHref="/workflows/anticoagulant"
      nextWorkflowLabel="Anticoagulant Interference"
      isNextWorkflowAvailable={!!result}
      outputTemplates={[
        {
          id: 'screening-comment',
          label: 'Screening Comment',
          content: `Coagulation screening shows {{pattern}}. Recommendations: {{recommendations}}`,
          tokens: ['pattern', 'recommendations'],
        },
      ]}
      onSaveOutput={(output) => console.log('Save output:', output)}
      onCopyOutput={(text) => navigator.clipboard.writeText(text)}
    >
      <div className="space-y-4">
        {/* Case Selector */}
        <CaseSelector
          value={formState.caseId}
          onChange={(caseId) => setFormState(prev => ({ ...prev, caseId }))}
        />

        {/* TKT-0091: Loading indicator during auto-evaluation */}
        {isLoading && (
          <div className="flex items-center justify-center gap-2 rounded-lg border border-blue-200 bg-blue-50 p-4">
            <svg className="h-5 w-5 animate-spin text-blue-600" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <span className="text-sm font-medium text-blue-700">Evaluating screening results...</span>
          </div>
        )}

        {/* Assay Values */}
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-700">PT (seconds)</label>
            <input
              type="number"
              step="0.1"
              value={formState.ptValue}
              onChange={(e) => setFormState(prev => ({ ...prev, ptValue: e.target.value }))}
              className="mt-1 block w-full rounded border border-slate-300 px-3 py-2 text-sm"
              placeholder="e.g., 12.5"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">aPTT (seconds)</label>
            <input
              type="number"
              step="0.1"
              value={formState.apttValue}
              onChange={(e) => setFormState(prev => ({ ...prev, apttValue: e.target.value }))}
              className="mt-1 block w-full rounded border border-slate-300 px-3 py-2 text-sm"
              placeholder="e.g., 35.0"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Thrombin Time (optional)</label>
            <input
              type="number"
              step="0.1"
              value={formState.ttValue}
              onChange={(e) => setFormState(prev => ({ ...prev, ttValue: e.target.value }))}
              className="mt-1 block w-full rounded border border-slate-300 px-3 py-2 text-sm"
              placeholder="e.g., 15.0"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Anti-Xa (optional)</label>
            <input
              type="number"
              step="0.01"
              value={formState.antiXaValue}
              onChange={(e) => setFormState(prev => ({ ...prev, antiXaValue: e.target.value }))}
              className="mt-1 block w-full rounded border border-slate-300 px-3 py-2 text-sm"
              placeholder="e.g., 0.5"
            />
          </div>
        </div>

        {/* Anticoagulant Gate */}
        <div className="rounded border border-slate-200 bg-slate-50 p-3">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formState.hasAnticoagulant}
              onChange={(e) => setFormState(prev => ({ ...prev, hasAnticoagulant: e.target.checked }))}
              className="rounded border-slate-300"
            />
            <span className="text-sm font-medium text-slate-700">Patient on anticoagulant</span>
          </label>
          
          {formState.hasAnticoagulant && (
            <div className="mt-2">
              <label className="block text-sm text-slate-600">Anticoagulant Type</label>
              <select
                value={formState.anticoagulantType}
                onChange={(e) => setFormState(prev => ({ ...prev, anticoagulantType: e.target.value as any }))}
                className="mt-1 block w-full rounded border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="NONE">None</option>
                <option value="DOAC">DOAC (Apixaban, Rivaroxaban, etc.)</option>
                <option value="UFH">Unfractionated Heparin</option>
                <option value="LMWH">LMWH (Enoxaparin, etc.)</option>
                <option value="WARFARIN">Warfarin</option>
                <option value="UNKNOWN">Unknown</option>
              </select>
            </div>
          )}
        </div>

        {/* Mixing Study Support */}
        <div className="rounded border border-slate-200 bg-slate-50 p-3">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formState.mixingStudyDone}
              onChange={(e) => setFormState(prev => ({ ...prev, mixingStudyDone: e.target.checked }))}
              className="rounded border-slate-300"
            />
            <span className="text-sm font-medium text-slate-700">Mixing study performed</span>
          </label>
          
          {formState.mixingStudyDone && (
            <div className="mt-2">
              <label className="block text-sm text-slate-600">Result</label>
              <select
                value={formState.mixingStudyResult}
                onChange={(e) => setFormState(prev => ({ ...prev, mixingStudyResult: e.target.value as any }))}
                className="mt-1 block w-full rounded border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">Select result...</option>
                <option value="corrected">Corrected (suggests factor deficiency)</option>
                <option value="not_corrected">Not corrected (suggests inhibitor)</option>
              </select>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <div>
            <h3 className="text-sm font-medium text-slate-700">Mixing Study Calculator</h3>
            <p className="text-xs text-slate-500">
              Immediate and incubated mixing support belongs to Screening Interpretation and is available here again.
            </p>
          </div>
          <MixingStudyPanel />
        </div>

        {/* Evaluation is triggered via Action Rail (Run Evaluation button) */}
        <p className="text-xs text-slate-500">
          Click "Run Evaluation" below to run screening interpretation
        </p>
      </div>
    </WorkflowModuleShell>
  );
}
