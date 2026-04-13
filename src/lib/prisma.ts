// CHG-0011: Prisma singleton helper
import { PrismaClient } from '@prisma/client';

let prisma: PrismaClient | undefined;

export const getPrismaClient = async (): Promise<PrismaClient> => {
  if (!prisma) {
    prisma = new PrismaClient();
    await prisma.$connect();
  }
  return prisma;
};
