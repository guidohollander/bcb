/* eslint-disable no-console */
// CHG-0065: Reseed duplicate case identifiers in local test data
const { PrismaClient } = require('@prisma/client');

function deriveBaseToken(patientId) {
  if (typeof patientId !== 'string' || patientId.trim().length === 0) {
    return '2026';
  }

  const trimmed = patientId.trim();

  if (trimmed.startsWith('PAT-')) {
    const remainder = trimmed.slice(4);
    const withoutNumericTail = remainder.replace(/-\d+$/, '');
    return withoutNumericTail || '2026';
  }

  const match = trimmed.match(/^(.*?)(?:-(\d+))?$/);
  if (!match) {
    return trimmed;
  }

  return (match[1] || trimmed).replace(/-+$/, '');
}

function buildUniqueToken(base, ordinal) {
  return `${base}-${String(ordinal).padStart(3, '0')}`;
}

function mapIdentifier(prefix, token) {
  if (!prefix) {
    return token;
  }

  return `${prefix}-${token}`;
}

async function main() {
  const prisma = new PrismaClient();

  try {
    const cases = await prisma.case.findMany({
      where: { archived: false },
      select: {
        id: true,
        externalData: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'asc' },
    });

    const grouped = new Map();

    for (const item of cases) {
      const key = item.externalData?.patientId || '';
      const existing = grouped.get(key) || [];
      existing.push(item);
      grouped.set(key, existing);
    }

    const duplicateGroups = [...grouped.entries()].filter(([patientId, group]) => patientId && group.length > 1);

    if (duplicateGroups.length === 0) {
      console.log('No duplicate patient identifiers found.');
      return;
    }

    let rewrittenCount = 0;

    for (const [patientId, group] of duplicateGroups) {
      const base = deriveBaseToken(patientId);

      for (let index = 1; index < group.length; index += 1) {
        const target = group[index];
        const token = buildUniqueToken(base, index + 1);

        const nextExternalData = {
          ...target.externalData,
          patientId: mapIdentifier('PAT', token),
          mrn: mapIdentifier('MRN', token),
          encounterId: mapIdentifier('ENC', token),
        };

        await prisma.case.update({
          where: { id: target.id },
          data: {
            externalData: nextExternalData,
          },
        });

        rewrittenCount += 1;
        console.log(`Rewrote case ${target.id} -> ${nextExternalData.patientId}`);
      }
    }

    const refreshed = await prisma.case.findMany({
      where: { archived: false },
      select: { externalData: true },
    });

    const counts = new Map();
    for (const item of refreshed) {
      const key = item.externalData?.patientId || '';
      counts.set(key, (counts.get(key) || 0) + 1);
    }

    const remainingDuplicates = [...counts.entries()].filter(([key, count]) => key && count > 1);
    console.log(`Rewritten records: ${rewrittenCount}`);
    console.log(`Remaining duplicate patient IDs: ${remainingDuplicates.length}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
