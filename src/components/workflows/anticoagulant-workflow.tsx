'use client';

/**
 * Anticoagulant Interference Workflow
 */

import { useState, useCallback, useEffect } from 'react';
import { WorkflowModuleShell } from './workflow-module-shell';
import { CaseSelector } from '@/components/cases/case-selector';
import type { Case } from '@/domains/cases';

type AnticoagulantResult = {
  allow: boolean;
  rationale: string[];
  requiredActions: string[];
};

type FormState = {
  caseId: string;
  anticoagulantType: 'NONE' | 'DOAC_APIXABAN' | 'DOAC_RIVAROXABAN' | 'DOAC_DABIGATRAN' | 'UFH' | 'LMWH' | 'WARFARIN' | 'UNKNOWN';
  lastDoseHours: string;
  testType: 'LA_TESTING' | 'CLOTTING_FACTOR' | 'INHIBITOR_ASSESSMENT';
};

const defaultState: FormState = {
  caseId: '',
  anticoagulantType: 'NONE',
  lastDoseHours: '',
  testType: 'LA_TESTING',
};

interface AnticoagulantWorkflowProps {
  initialCaseId?: string;
  caseData?: Case;
}

export function AnticoagulantWorkflow({ initialCaseId, caseData: preloadedCaseData }: AnticoagulantWorkflowProps) {
  const [formState, setFormState] = useState<FormState>({
    ...defaultState,
    caseId: initialCaseId || '',
  });
  const [caseData, setCaseData] = useState<Case | undefined>(preloadedCaseData);
  const [result, setResult] = useState<AnticoagulantResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [preselectedCaseId] = useState(initialCaseId);

  useEffect(() => {
    // If we have preloaded case data, use it directly
    if (preloadedCaseData) {
      setCaseData(preloadedCaseData);
      const anticoagulant = preloadedCaseData.externalData?.anticoagulant;
      if (anticoagulant) {
        setFormState(prev => ({
          ...prev,
          anticoagulantType: anticoagulant.type,
        }));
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
          const anticoagulant = data.data.externalData?.anticoagulant;
          if (anticoagulant) {
            setFormState(prev => ({
              ...prev,
              anticoagulantType: anticoagulant.type,
            }));
          }
        }
      })
      .catch(console.error);
  }, [formState.caseId, preselectedCaseId, preloadedCaseData]);

  const evaluate = useCallback(async () => {
    console.log('evaluate called with formState:', formState);
    setIsLoading(true);
    try {
      // Map specific DOAC types to generic 'DOAC' for API
      let anticoagulantType: 'NONE' | 'DOAC' | 'UFH' | 'LMWH' | 'WARFARIN' | 'UNKNOWN' = 'UNKNOWN';
      if (formState.anticoagulantType.startsWith('DOAC_')) {
        anticoagulantType = 'DOAC';
      } else if (['NONE', 'UFH', 'LMWH', 'WARFARIN', 'UNKNOWN'].includes(formState.anticoagulantType)) {
        anticoagulantType = formState.anticoagulantType as 'NONE' | 'UFH' | 'LMWH' | 'WARFARIN' | 'UNKNOWN';
      }
      
      const requestBody = {
        caseId: formState.caseId,
        context: {
          anticoagulant: anticoagulantType,
          lastDoseHours: Number(formState.lastDoseHours) || undefined,
        },
        gate: formState.testType || 'LA_TESTING',
      };
      console.log('Anticoagulant request body:', requestBody);
      
      const response = await fetch('/api/workflows/anticoagulant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });
      
      console.log('Anticoagulant API response status:', response.status);
      const data = await response.json();
      console.log('Anticoagulant API response data:', data);
      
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

  const getResultMode = (): 'success' | 'warning' | 'neutral' => {
    if (!result) return 'neutral';
    if (result.allow && result.requiredActions.length === 0) return 'success';
    if (result.allow && result.requiredActions.length > 0) return 'warning';
    return 'neutral';
  };

  useEffect(() => {
    if (!formState.caseId || isLoading) return;
    if (!formState.anticoagulantType || !formState.testType) return;
    
    const timer = setTimeout(() => {
      evaluate();
    }, 800);
    
    return () => clearTimeout(timer);
  }, [formState.caseId, formState.anticoagulantType, formState.lastDoseHours, formState.testType]);

  return (
    <WorkflowModuleShell
      title="Anticoagulant Interference"
      description="Assess anticoagulant impact on coagulation testing"
      moduleId="anticoagulant"
      caseData={caseData}
      initialCaseId={initialCaseId}
      showResult={!!result}
      resultMode={getResultMode()}
      resultTitle={result ? (result.allow ? 'Testing Allowed' : 'Testing Blocked') : 'Result'}
      resultRationale={result ? (
        <div className="space-y-2">
          {result.rationale.map((r, i) => <p key={i}>{r}</p>)}
        </div>
      ) : undefined}
      resultRequiredActions={result?.requiredActions}
      onContinue={evaluate}
      onSaveResult={() => console.log('Save result')}
      onCopyResult={() => result && navigator.clipboard.writeText(result.rationale.join('; '))}
      nextWorkflowHref="/workflows/dic"
      nextWorkflowLabel="DIC Scoring"
      isNextWorkflowAvailable={!!result}
      outputTemplates={[
        {
          id: 'ac-comment',
          label: 'Anticoagulant Comment',
          content: `Patient on {{anticoagulant}}. Testing {{condition}}: {{rationale}}`,
          tokens: ['anticoagulant', 'condition', 'rationale'],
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

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-700">Anticoagulant Type</label>
            <select
              value={formState.anticoagulantType}
              onChange={(e) => setFormState(prev => ({ ...prev, anticoagulantType: e.target.value as any }))}
              className="mt-1 block w-full rounded border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="NONE">None</option>
              <option value="DOAC_APIXABAN">DOAC - Apixaban (Eliquis)</option>
              <option value="DOAC_RIVAROXABAN">DOAC - Rivaroxaban (Xarelto)</option>
              <option value="DOAC_DABIGATRAN">DOAC - Dabigatran (Pradaxa)</option>
              <option value="UFH">Unfractionated Heparin (UFH)</option>
              <option value="LMWH">Low Molecular Weight Heparin (LMWH)</option>
              <option value="WARFARIN">Warfarin</option>
              <option value="UNKNOWN">Unknown</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Hours Since Last Dose</label>
            <input
              type="number"
              value={formState.lastDoseHours}
              onChange={(e) => setFormState(prev => ({ ...prev, lastDoseHours: e.target.value }))}
              className="mt-1 block w-full rounded border border-slate-300 px-3 py-2 text-sm"
              placeholder="e.g., 12"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Test Type / Clinical Gate</label>
            <select
              value={formState.testType}
              onChange={(e) => setFormState(prev => ({ ...prev, testType: e.target.value as any }))}
              className="mt-1 block w-full rounded border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="LA_TESTING">Lupus Anticoagulant Testing</option>
              <option value="CLOTTING_FACTOR">Clotting Factor Assay</option>
              <option value="INHIBITOR_ASSESSMENT">Inhibitor Assessment</option>
            </select>
          </div>
        </div>

        {/* Evaluation is triggered via Action Rail (Run Evaluation button) */}
        <p className="text-xs text-slate-500">
          Click "Run Evaluation" below to assess anticoagulant interference
        </p>
      </div>
    </WorkflowModuleShell>
  );
}
