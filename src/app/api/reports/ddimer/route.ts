// CHG-0061: Traceability header added during drift remediation
import { NextResponse } from 'next/server';
import { withPrisma } from '@/lib/http/with-prisma';
import { CaseService } from '@/lib/services/case-service';

export const GET = withPrisma(async (prisma) => {
  const service = new CaseService(prisma);
  const cases = await service.listCases();

  const unitCounts = { FEU: 0, DDU: 0 };
  const mismatches: Array<{ caseId: string; patientId: string; resultUnit: string }> = [];

  cases.forEach((record) => {
    const assays = record.externalData.assays;
    if (!assays) {
      return;
    }
    const result = assays.dDimer;
    if (!result) {
      return;
    }

    if (result.unit === 'FEU') {
      unitCounts.FEU += 1;
    }

    if (result.unit === 'DDU') {
      unitCounts.DDU += 1;
      mismatches.push({
        caseId: record.id,
        patientId: record.externalData.patientId,
        resultUnit: result.unit,
      });
    }
  });

  return NextResponse.json({
    data: {
      units: unitCounts,
      mismatches,
    },
  });
});
