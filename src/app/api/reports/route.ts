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
  try {
    const service = new CaseService(prisma);
    const records = await service.listCases();

    const cases: Array<ReturnType<typeof caseSchema.parse>> = [];
    let validationErrors = 0;

    records.forEach((record) => {
      try {
        const normalized = normalizeNulls(record);
        const parsed = caseSchema.safeParse(normalized);
        if (parsed.success) {
          cases.push(parsed.data);
        } else {
          validationErrors++;
          // Log full details in development to identify schema drift
          if (process.env.NODE_ENV === 'development') {
            console.warn(`[Reports API] Case ${record.id ?? 'unknown'} validation failed:`,
              parsed.error.issues.map(i => `${i.path.join('.')}: ${i.message}`).join(', '));
          }
        }
      } catch (e) {
        validationErrors++;
        console.warn('[Reports API] Case normalization failed:', e);
      }
    });

    // Log summary in development
    if (process.env.NODE_ENV === 'development' && validationErrors > 0) {
      console.warn(`[Reports API] ${validationErrors}/${records.length} cases failed validation`);
    }

    // Return data even if some cases failed validation
    return NextResponse.json({
      data: {
        specimenRejectionsPareto: aggregateSpecimenRejectionPareto(cases),
        criticalCallRunChart: aggregateCriticalCallRunChart(cases),
        skippedRecords: validationErrors,
      },
    });
  } catch (error) {
    console.error('Reports API error:', error);
    return NextResponse.json(
      { error: 'Failed to generate reports', details: String(error) },
      { status: 500 }
    );
  }
});
