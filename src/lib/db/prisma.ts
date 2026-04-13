// CHG-0004: Prisma client singleton with retry
import { PrismaClient } from '@prisma/client';

const MAX_RETRIES = 3;
const MIN_TIMEOUT = 500;
const MAX_TIMEOUT = 2000;

const prismaClientSingleton = () =>
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

let prisma: PrismaClient | undefined;

export const getPrismaClient = async () => {
  if (prisma) {
    return prisma;
  }

  const attemptConnect = async (): Promise<PrismaClient> => {
    const client = prismaClientSingleton();
    await client.$connect();
    return client;
  };

  const connectWithRetry = async (retries: number): Promise<PrismaClient> => {
    try {
      prisma = await attemptConnect();
      return prisma;
    } catch (error) {
      if (retries === 0) {
        throw error;
      }
      const delay = Math.min(MAX_TIMEOUT, MIN_TIMEOUT * 2 ** (MAX_RETRIES - retries));
      await new Promise<void>((resolve) => {
        setTimeout(resolve, delay);
      });
      return connectWithRetry(retries - 1);
    }
  };

  return connectWithRetry(MAX_RETRIES);
};
