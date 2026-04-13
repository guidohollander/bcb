'use client';

/**
 * CaseContextBanner - Used on case detail and every module page
 * Must contain: case label, urgency, scenario, current pattern, specimen status, anticoagulant status
 * Visually compact and persistent near the top
 */

import { getCaseDisplayName } from '@/components/cases/cases-list-view-model';
import type { Case } from '@/domains/cases';
import { StatusChip, UrgencyChip, CaseStatusChip, type StatusVariant } from './status-chip';

interface CaseContextBannerProps {
  caseLabel: string;
  patientId?: string;
  urgency: 'ROUTINE' | 'PRIORITY' | 'STAT';
  status: 'OPEN' | 'IN_PROGRESS' | 'ESCALATED' | 'CLOSED';
  scenario?: string;
  pattern?: string;
  specimenStatus?: string;
  anticoagulantStatus?: string;
  compact?: boolean;
}

export function CaseContextBanner({
  caseLabel,
  patientId,
  urgency,
  status,
  scenario,
  pattern,
  specimenStatus,
  anticoagulantStatus,
  compact = false,
}: CaseContextBannerProps) {
  let specimenVariant: StatusVariant = 'neutral';
  if (specimenStatus === 'valid') {
    specimenVariant = 'success';
  } else if (specimenStatus === 'hold') {
    specimenVariant = 'warning';
  } else if (specimenStatus === 'recollect') {
    specimenVariant = 'critical';
  }

  return (
    <div className={`rounded-lg border border-slate-200 bg-white ${compact ? 'p-2' : 'p-3'}`}>
      <div className={`flex flex-wrap items-center gap-2 ${compact ? '' : 'gap-3'}`}>
        {/* Case Label */}
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-medium text-slate-500">Case</span>
          <span className="text-sm font-medium text-slate-900">{caseLabel}</span>
        </div>

        {/* Patient ID if available */}
        {patientId && patientId !== caseLabel && (
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-medium text-slate-500">Patient</span>
            <span className="text-sm font-medium text-slate-700">{patientId}</span>
          </div>
        )}

        {/* Divider */}
        <span className="hidden text-slate-300 sm:inline">|</span>

        {/* Status & Urgency */}
        <div className="flex items-center gap-2">
          <UrgencyChip urgency={urgency} />
          <CaseStatusChip status={status} />
        </div>

        {/* Scenario */}
        <StatusChip
          variant="neutral"
          label={scenario?.replace(/_/g, ' ') ?? 'Unknown'}
          showDot={false}
        />

        {/* Pattern */}
        {pattern && (
          <StatusChip
            variant="info"
            label={pattern?.replace(/_/g, ' ') ?? pattern}
            showDot={false}
          />
        )}

        {/* Specimen Status */}
        {specimenStatus && (
          <StatusChip 
            variant={specimenVariant}
            label={`Specimen: ${specimenStatus}`} 
            size="sm"
          />
        )}

        {/* Anticoagulant Status */}
        {anticoagulantStatus && (
          <StatusChip 
            variant="neutral" 
            label={`AC: ${anticoagulantStatus}`} 
            size="sm"
          />
        )}
      </div>
    </div>
  );
}

// Convenience component that takes a full Case object
export function CaseContextBannerFromCase({ 
  caseData, 
  compact 
}: { 
  caseData: Case; 
  compact?: boolean;
}) {
  const specimenWorkflow = caseData.workflows?.specimenIntegrity;
  const specimenStatus = specimenWorkflow?.decision?.toLowerCase() as 'valid' | 'hold' | 'recollect' | undefined;
  
  const screeningWorkflow = caseData.workflows?.screening;
  const pattern = screeningWorkflow?.pattern;

  const anticoagulant = caseData.externalData?.anticoagulant;
  const anticoagulantStatus = anticoagulant?.type !== 'NONE'
    ? anticoagulant?.type?.replace(/_/g, ' ')
    : undefined;

  return (
    <CaseContextBanner
      caseLabel={getCaseDisplayName(caseData)}
      patientId={caseData.externalData?.patientId}
      urgency={caseData.urgency}
      status={caseData.status}
      scenario={caseData.suggestedScenario ?? undefined}
      pattern={pattern}
      specimenStatus={specimenStatus}
      anticoagulantStatus={anticoagulantStatus}
      compact={compact}
    />
  );
}
