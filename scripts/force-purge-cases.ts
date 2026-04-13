// Force purge all cases - stops simulator first, then deletes all cases
import { getPrismaClient } from '../src/lib/db/prisma';

async function forcePurge() {
  console.log('Force purging all cases...');
  const prisma = await getPrismaClient();
  
  // Delete all cases
  const result = await prisma.case.deleteMany({});
  console.log(`✓ Deleted ${result.count} cases`);
  
  // Verify deletion
  const remaining = await prisma.case.count();
  console.log(`Remaining cases: ${remaining}`);
  
  if (remaining > 0) {
    console.log('⚠️ Some cases still exist, attempting second deletion...');
    const result2 = await prisma.case.deleteMany({});
    console.log(`✓ Deleted ${result2.count} more cases`);
  }
  
  await prisma.$disconnect();
}

forcePurge().catch((err) => {
  console.error('Error purging cases:', err);
  process.exit(1);
});
