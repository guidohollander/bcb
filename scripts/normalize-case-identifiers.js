/* eslint-disable no-console */
// CHG-0065: Normalize prefixed patient identifiers in local test data
const { PrismaClient } = require('@prisma/client');

function normalizePatientId(patientId) {
  if (typeof patientId !== 'string') {
    return patientId;
  }

  let next = patientId;
  while (next.startsWith('PAT-PAT-')) {
    next = next.slice(4);
  }

  return next;
}

function mapIdentifier(prefix, patientId) {
  const token = String(patientId || '').replace(/^PAT-/, '');
  return `${prefix}-${token}`;
}

async function main() {
  const prisma = new PrismaClient();

  try {
    const cases = await prisma.case.findMany({
      where: { archived: false },
      select: { id: true, externalData: true },
    });

    const targets = cases
      .map((item) => {
        const current = item.externalData?.patientId;
        const normalized = normalizePatientId(current);
        if (!current || current === normalized) {
          return null;
        }

        return {
          id: item.id,
          current,
          normalized,
          externalData: {
            ...item.externalData,
            patientId: normalized,
            mrn: mapIdentifier('MRN', normalized),
            encounterId: mapIdentifier('ENC', normalized),
          },
        };
      })
      .filter(Boolean);

    if (targets.length === 0) {
      console.log('No identifier normalization needed.');
      return;
    }

    for (const target of targets) {
      await prisma.case.update({
        where: { id: target.id },
        data: {
          externalData: target.externalData,
        },
      });

      console.log(`Normalized ${target.id}: ${target.current} -> ${target.normalized}`);
    }

    console.log(`Normalized records: ${targets.length}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
