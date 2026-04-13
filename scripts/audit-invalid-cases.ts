import { PrismaClient } from '@prisma/client';
import { caseSchema } from '../src/domains/cases/types';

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

async function main() {
  const prisma = new PrismaClient();

  try {
    const records = await prisma.case.findMany({ where: { archived: false } });
    let bad = 0;

    for (const record of records) {
      const parsed = caseSchema.safeParse(normalizeNulls(record));
      if (!parsed.success) {
        bad += 1;
        console.log(`CASE ${record.id}`);
        for (const issue of parsed.error.issues.slice(0, 8)) {
          console.log(` - ${issue.path.join('.')} :: ${issue.message}`);
        }
      }
    }

    console.log(`total=${records.length} bad=${bad}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
