// CHG-0011: Helper to inject Prisma client into handlers
import { PrismaClient } from '@prisma/client';
import { NextRequest, NextResponse } from 'next/server';
import { mapErrorToResponse } from '../errors/map-error';

let prisma: PrismaClient | undefined;

const getPrismaClient = async (): Promise<PrismaClient> => {
  if (!prisma) {
    prisma = new PrismaClient();
    await prisma.$connect();
  }
  return prisma;
};

export const withPrisma = <Context>(
  handler: (
    prismaClient: PrismaClient,
    request: NextRequest,
    context: Context,
  ) => Promise<Response>,
) =>
  async (request: NextRequest, context: Context): Promise<Response> => {
    try {
      const client = await getPrismaClient();
      return await handler(client, request, context);
    } catch (error) {
      const mapped = mapErrorToResponse(error);
      return NextResponse.json(mapped.body, { status: mapped.statusCode });
    }
  };
