// Purge using Prisma raw query
import { getPrismaClient } from '../src/lib/db/prisma';

async function rawPurge() {
  console.log('Raw purge starting...');
  const prisma = await getPrismaClient();
  
  try {
    // Count before
    const countBefore = await prisma.case.count();
    console.log(`Cases before: ${countBefore}`);
    
    // Use raw MongoDB command
    const result = await prisma.$runCommandRaw({
      delete: 'Case',
      deletes: [{ q: {}, limit: 0 }]
    });
    
    console.log('Delete result:', result);
    
    // Count after
    const countAfter = await prisma.case.count();
    console.log(`Cases after: ${countAfter}`);
    console.log(`✓ Deleted ${countBefore - countAfter} cases`);
    
  } finally {
    await prisma.$disconnect();
  }
}

rawPurge().catch((err) => {
  console.error('Error:', err);
  process.exit(1);
});
