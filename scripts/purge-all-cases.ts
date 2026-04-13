// Purge all cases from the database
// Run with: $env:DATABASE_URL="mongodb://localhost:27018/coagulation-buddy?replicaSet=rs0&directConnection=true"; npx tsx scripts/purge-all-cases.ts
import { getPrismaClient } from '../src/lib/db/prisma';

async function purgeAllCases() {
  console.log('Purging all cases...');
  const prisma = await getPrismaClient();
  const result = await prisma.case.deleteMany({});
  console.log(`✓ Deleted ${result.count} cases`);
  await prisma.$disconnect();
}

purgeAllCases().catch((err) => {
  console.error('Error purging cases:', err);
  process.exit(1);
});
