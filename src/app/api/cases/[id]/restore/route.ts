// CHG-0061: Traceability header added during drift remediation
import { NextResponse } from 'next/server';
import { withPrisma } from '@/lib/http/with-prisma';

type RouteContext = {
  params: Promise<{ id: string }>;
};

export const POST = withPrisma(async (prisma, _request, context: RouteContext) => {
  const { id } = await context.params;
  const restored = await prisma.case.update({
    where: { id },
    data: {
      archived: false,
      status: 'OPEN',
    },
  });

  return NextResponse.json({ data: restored });
});
