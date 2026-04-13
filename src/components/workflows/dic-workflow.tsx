'use client';

/**
 * DIC Scoring Workflow - ISTH Criteria
 */

import { useState, useCallback, useEffect } from 'react';
import { WorkflowModuleShell } from './workflow-module-shell';
import { CaseSelector } from '@/components/cases/case-selector';
import { StatusChip } from '@/components/design-system/status-chip';
import type { Case } from '@/domains/cases';

type DICResult = {
  eligible: boolean;
  total: number;
  components: {
    platelets: number;
    pt: number;
    fibrinMarkers: number;
    fibrinogen: number;
  };
  interpretation: string;
};

type FormState = {
  caseId: string;
  plateletCount: string;
  plateletTrend: 'stable' | 'falling' | 'n_a';
  ptSeconds: string;
  ptElevated: boolean;
  fibrinMarkers: 'normal' | 'moderate' | 'strong';
  fibrinogen: string;
};

const defaultState: FormState = {
  caseId: '',
  plateletCount: '',
  plateletTrend: 'stable',
  ptSeconds: '',
  ptElevated: false,
  fibrinMarkers: 'normal',
  fibrinogen: '',
};

interface DICWorkflowProps {
  initialCaseId?: string;
  caseData?: Case;
}

export function DICWorkflow({ initialCaseId, caseData: preloadedCaseData }: DICWorkflowProps) {
  const [formState, setFormState] = useState<FormState>({
    ...defaultState,
    caseId: initialCaseId || '',
  });
  const [caseData, setCaseData] = useState<Case | undefined>(preloadedCaseData);
  const [result, setResult] = useState<DICResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [preselectedCaseId] = useState(initialCaseId);

  useEffect(() => {
    // If we have preloaded case data, use it directly
    if (preloadedCaseData) {
      setCaseData(preloadedCaseData);
      const assays = preloadedCaseData.externalData?.assays;
      setFormState(prev => ({
        ...prev,
        plateletCount: assays?.plateletCount?.value?.toString() || '',
        ptSeconds: assays?.ptInr?.value?.toString() || '',
        fibrinogen: assays?.fibrinogen?.value?.toString() || '',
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
    
    fetch(`/api/cases/${formState.caseId}`)
      .then(res => res.json())
      .then(data => {
        if (data.data) {
          setCaseData(data.data);
          const assays = data.data.externalData?.assays;
          setFormState(prev => ({
            ...prev,
            plateletCount: assays?.plateletCount?.value?.toString() || '',
            ptSeconds: assays?.ptInr?.value?.toString() || '',
            fibrinogen: assays?.fibrinogen?.value?.toString() || '',
          }));
        }
      })
      .catch(console.error);
  }, [formState.caseId, preselectedCaseId]);

  const calculateScore = useCallback(async () => {
    console.log('calculateScore called with formState:', formState);
    setIsLoading(true);
    try {
      const requestBody = {
        caseId: formState.caseId,
        input: {
          eligibilityConfirmed: true,
          plateletCount: Number(formState.plateletCount),
          ptProlongationSeconds: Number(formState.ptSeconds),
          fibrinMarkers: formState.fibrinMarkers as 'normal' | 'moderate' | 'strong',
          fibrinogen: Number(formState.fibrinogen),
        },
      };
      console.log('DIC request body:', requestBody);
      
      const response = await fetch('/api/workflows/dic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });
      
      console.log('DIC API response status:', response.status);
      const data = await response.json();
      console.log('DIC API response data:', data);
      
      if (data.data) {
        setResult(data.data);
        // Auto-save: Result is already saved to case by API
        console.log('✓ Workflow result auto-saved to case');
      }
    } catch (error) {
      console.error('DIC calculation failed:', error);
    } finally {
      setIsLoading(false);
    }
  }, [formState]);

  const getResultMode = (): 'success' | 'warning' | 'critical' => {
    if (!result) return 'success';
    // Interpretation is a string like "DIC unlikely" or "Overt DIC likely"
    if (result.total >= 5) return 'critical';
    if (result.total >= 3) return 'warning';
    return 'success';
  };

  const formatInterpretation = (interp: string) => {
    return interp.replace(/_/g, ' ').replace(/dic/g, 'DIC').replace(/\b\w/g, l => l.toUpperCase());
  };

  // Auto-evaluate when form has sufficient data (debounced)
  useEffect(() => {
    if (!formState.caseId || isLoading) return;
    if (!formState.plateletCount || !formState.ptSeconds || !formState.fibrinogen) return;
    
    const timer = setTimeout(() => {
      calculateScore();
    }, 800);
    
    return () => clearTimeout(timer);
  }, [formState.caseId, formState.plateletCount, formState.plateletTrend, formState.ptSeconds, 
      formState.ptElevated, formState.fibrinMarkers, formState.fibrinogen]);

  return (
    <WorkflowModuleShell
      title="DIC Scoring"
      description="ISTH DIC scoring with component review"
      moduleId="dic"
      caseData={caseData}
      initialCaseId={initialCaseId}
      showResult={!!result}
      resultMode={getResultMode()}
      resultTitle={result ? `Score: ${result.total}` : 'Result'}
      resultRationale={result ? (
        <div className="space-y-2">
          <p className="font-medium">Component Scores:</p>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>Platelets: {result.components.platelets}</div>
            <div>PT: {result.components.pt}</div>
            <div>Fibrin markers: {result.components.fibrinMarkers}</div>
            <div>Fibrinogen: {result.components.fibrinogen}</div>
          </div>
        </div>
      ) : undefined}
      resultNextActions={result ? [result.interpretation] : undefined}
      onContinue={calculateScore}
      onSaveResult={() => console.log('Save result')}
      onCopyResult={() => result && navigator.clipboard.writeText(`DIC Score: ${result.total} - ${result.interpretation}`)}
      nextWorkflowHref="/workflows/major-hemorrhage"
      nextWorkflowLabel="Major Hemorrhage Support"
      isNextWorkflowAvailable={!!result}
      outputTemplates={[
        {
          id: 'dic-comment',
          label: 'DIC Comment',
          content: `ISTH DIC Score: {{score}} ({{interpretation}}). {{recommendation}}`,
          tokens: ['score', 'interpretation', 'recommendation'],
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

        {/* Eligibility Gate */}
        <div className="rounded border border-slate-200 bg-slate-50 p-3">
          <div className="flex items-center gap-2">
            <StatusChip variant="info" label="ISTH Criteria" />
            <span className="text-sm text-slate-600">Underlying condition causing DIC (e.g., sepsis, trauma, malignancy)</span>
          </div>
        </div>

        {/* Score Inputs */}
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-700">Platelet Count (×10⁹/L)</label>
            <input
              type="number"
              value={formState.plateletCount}
              onChange={(e) => setFormState(prev => ({ ...prev, plateletCount: e.target.value }))}
              className="mt-1 block w-full rounded border border-slate-300 px-3 py-2 text-sm"
              placeholder="e.g., 150"
            />
            <select
              value={formState.plateletTrend}
              onChange={(e) => setFormState(prev => ({ ...prev, plateletTrend: e.target.value as any }))}
              className="mt-2 block w-full rounded border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="stable">Stable</option>
              <option value="falling">Falling (&gt;50% in 24h)</option>
              <option value="n_a">N/A</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">PT (seconds above upper limit)</label>
            <input
              type="number"
              step="0.1"
              value={formState.ptSeconds}
              onChange={(e) => setFormState(prev => ({ ...prev, ptSeconds: e.target.value }))}
              className="mt-1 block w-full rounded border border-slate-300 px-3 py-2 text-sm"
              placeholder="e.g., 3.0"
            />
            <label className="mt-2 flex items-center gap-2">
              <input
                type="checkbox"
                checked={formState.ptElevated}
                onChange={(e) => setFormState(prev => ({ ...prev, ptElevated: e.target.checked }))}
                className="rounded border-slate-300"
              />
              <span className="text-sm">PT prolonged (&gt;3s)</span>
            </label>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Fibrin-Related Markers</label>
            <select
              value={formState.fibrinMarkers}
              onChange={(e) => setFormState(prev => ({ ...prev, fibrinMarkers: e.target.value as any }))}
              className="mt-1 block w-full rounded border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="normal">No increase (0 pts)</option>
              <option value="moderate">Moderate increase (2 pts)</option>
              <option value="strong">Strong increase (3 pts)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Fibrinogen (g/L)</label>
            <input
              type="number"
              step="0.1"
              value={formState.fibrinogen}
              onChange={(e) => setFormState(prev => ({ ...prev, fibrinogen: e.target.value }))}
              className="mt-1 block w-full rounded border border-slate-300 px-3 py-2 text-sm"
              placeholder="e.g., 2.5"
            />
          </div>
        </div>

        {/* Evaluation is triggered via Action Rail (Run Evaluation button) */}
        <p className="text-xs text-slate-500">
          Click "Run Evaluation" below to calculate DIC score
        </p>
      </div>
    </WorkflowModuleShell>
  );
}
