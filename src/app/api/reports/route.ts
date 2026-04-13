// CHG-0061: Traceability header added during drift remediation
import { NextResponse } from 'next/server';
import { caseSchema } from '@/domains/cases';
import { withPrisma } from '@/lib/http/with-prisma';
import { aggregateCriticalCallRunChart, aggregateSpecimenRejectionPareto } from '@/lib/reports/aggregations';
import { CaseService } from '@/lib/services/case-service';

function normalizeNulls(value: unknown): unknown {
  if (value instanceof Date) {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => normalizeNulls(item));
  }

  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>).map(([key, entry]) => {
      if (entry === null) {
        return [key, undefined];
      }

      return [key, normalizeNulls(entry)];
    });

    return Object.fromEntries(entries);
  }

  return value;
}

export const GET = withPrisma(async (prisma) => {
  const service = new CaseService(prisma);
  const records = await service.listCases();

  const cases: Array<ReturnType<typeof caseSchema.parse>> = [];
  records.forEach((record) => {
    const parsed = caseSchema.safeParse(normalizeNulls(record));
    if (parsed.success) {
      cases.push(parsed.data);
    }
  });

  return NextResponse.json({
    data: {
      specimenRejectionsPareto: aggregateSpecimenRejectionPareto(cases),
      criticalCallRunChart: aggregateCriticalCallRunChart(cases),
      skippedRecords: Math.max(0, records.length - cases.length),
    },
  });
});
