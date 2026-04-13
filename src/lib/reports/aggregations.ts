// CHG-0061: Traceability header added during drift remediation
import type { Case } from '@/domains/cases';

type ParetoItem = {
  reason: string;
  count: number;
  cases: Array<{
    caseId: string;
    patientId: string;
  }>;
  cumulativePercentage: number;
};

type SpecimenRejectionPareto = {
  totalRejectedCases: number;
  items: ParetoItem[];
};

type TurnaroundPoint = {
  caseId: string;
  patientId: string;
  turnaroundMinutes: number;
  recordedAt: string;
};

type CriticalCallRunChart = {
  points: TurnaroundPoint[];
  averageMinutes: number;
};

const getSpecimenIntegrityWorkflow = (record: Case) => record.workflows?.specimenIntegrity;

export function aggregateSpecimenRejectionPareto(records: Case[]): SpecimenRejectionPareto {
  const counts = new Map<string, { count: number; cases: Map<string, string> }>();
  const rejectedCases = records.filter((record) => {
    const workflow = getSpecimenIntegrityWorkflow(record);
    return workflow && workflow.decision !== 'ACCEPT';
  });

  rejectedCases.forEach((record) => {
    const workflow = getSpecimenIntegrityWorkflow(record);
    if (!workflow) {
      return;
    }

    workflow.reasons.forEach((reason) => {
      const current = counts.get(reason) ?? { count: 0, cases: new Map<string, string>() };
      current.count += 1;
      if (record.id) {
        current.cases.set(record.id, record.externalData.patientId);
      }
      counts.set(reason, current);
    });
  });

  const total = Array.from(counts.values()).reduce((sum, entry) => sum + entry.count, 0);
  let running = 0;

  const items = Array.from(counts.entries())
    .map(([reason, value]) => ({
      reason,
      count: value.count,
      cases: Array.from(value.cases.entries()).map(([caseId, patientId]) => ({ caseId, patientId })),
    }))
    .sort((left, right) => right.count - left.count)
    .map((item) => {
      running += item.count;
      return {
        ...item,
        cumulativePercentage: total > 0 ? Math.round((running / total) * 100) : 0,
      };
    });

  return {
    totalRejectedCases: rejectedCases.length,
    items,
  };
}

function getTurnaroundPoint(record: Case): TurnaroundPoint | null {
  const createdAt = record.createdAt ? new Date(record.createdAt) : null;
  if (!createdAt || Number.isNaN(createdAt.getTime())) {
    return null;
  }

  return record.auditTrail.reduce<TurnaroundPoint | null>((found, entry) => {
    if (found) {
      return found;
    }

    const metadata = entry.metadata as Record<string, unknown>;
    const entryCreatedAt = entry.createdAt ? new Date(entry.createdAt) : null;
    const recordedAt = entryCreatedAt && !Number.isNaN(entryCreatedAt.getTime()) ? entryCreatedAt.toISOString() : createdAt.toISOString();

    if (typeof metadata.turnaroundMinutes === 'number') {
      return {
        caseId: record.id ?? 'unknown',
        patientId: record.externalData.patientId,
        turnaroundMinutes: metadata.turnaroundMinutes,
        recordedAt,
      };
    }

    const callLog = metadata.callLog as Record<string, unknown> | undefined;
    if (callLog && typeof callLog.timestamp === 'string') {
      const loggedAt = new Date(callLog.timestamp);
      if (!Number.isNaN(loggedAt.getTime())) {
        const turnaroundMinutes = Math.max(0, Math.round((loggedAt.getTime() - createdAt.getTime()) / 60000));
        return {
          caseId: record.id ?? 'unknown',
          patientId: record.externalData.patientId,
          turnaroundMinutes,
          recordedAt: loggedAt.toISOString(),
        };
      }
    }

    return null;
  }, null);
}

export function aggregateCriticalCallRunChart(records: Case[]): CriticalCallRunChart {
  const points = records
    .map(getTurnaroundPoint)
    .filter((point): point is TurnaroundPoint => point !== null)
    .sort((left, right) => new Date(left.recordedAt).getTime() - new Date(right.recordedAt).getTime());

  const averageMinutes =
    points.length > 0 ? Math.round(points.reduce((sum, point) => sum + point.turnaroundMinutes, 0) / points.length) : 0;

  return {
    points,
    averageMinutes,
  };
}
