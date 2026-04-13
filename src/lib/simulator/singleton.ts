// CHG-0071 / TKT-0085: Global singleton for the case simulator service

import type { PrismaClient } from '@prisma/client';
import { CaseService } from '@/lib/services/case-service';
import type { CreateCaseInput } from '@/lib/services/case-validation';
import { SimulatorService } from './simulator-service';

// Keep a reference to avoid re-creation during HMR
declare global {
  // eslint-disable-next-line no-var, vars-on-top
  var __simulatorService: SimulatorService | undefined;
  // eslint-disable-next-line no-var, vars-on-top
  var __simulatorPrisma: PrismaClient | undefined;
}

async function getOrCreateService(): Promise<SimulatorService> {
  if (!globalThis.__simulatorService) {
    const { PrismaClient } = await import('@prisma/client');
    if (!globalThis.__simulatorPrisma) {
      globalThis.__simulatorPrisma = new PrismaClient();
    }
    const caseService = new CaseService(globalThis.__simulatorPrisma);
    globalThis.__simulatorService = new SimulatorService(
      (input: CreateCaseInput) => caseService.createCase(input),
    );
  }
  return globalThis.__simulatorService;
}

export { getOrCreateService };
