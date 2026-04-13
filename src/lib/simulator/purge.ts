// CHG-0071 / CHG-0073: Purge cases utility
import { getPrismaClient } from '@/lib/db/prisma';

export class SyntheticPurgeService {
  async deleteAllSynthetic(): Promise<number> {
    const prisma = await getPrismaClient();
    // Simulator cases store source: 'Simulator' on externalData
    // Use raw query for MongoDB nested field filtering
    const cases = await prisma.$runCommandRaw({
      find: 'Case',
      filter: { 'externalData.source': 'Simulator' },
      projection: { _id: 1 }
    }) as { cursor: { firstBatch: Array<{ _id: string }> } };

    const ids = cases.cursor.firstBatch.map(c => c._id);
    if (ids.length === 0) return 0;

    const result = await prisma.case.deleteMany({
      where: {
        id: { in: ids },
      },
    });
    return result.count;
  }

  async deleteAllCases(): Promise<number> {
    const prisma = await getPrismaClient();
    const result = await prisma.case.deleteMany({});
    return result.count;
  }
}

// eslint-disable-next-line no-var
var purgeInstance: SyntheticPurgeService | undefined;

export function getOrCreatePurge(): SyntheticPurgeService {
  if (!purgeInstance) {
    purgeInstance = new SyntheticPurgeService();
  }
  return purgeInstance;
}
