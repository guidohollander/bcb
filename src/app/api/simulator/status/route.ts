// CHG-0071: Simulator status query
import { NextResponse } from 'next/server';
import { getOrCreateService } from '@/lib/simulator/singleton';

export const dynamic = 'force-dynamic';

export async function GET() {
  const simulator = await getOrCreateService();
  return NextResponse.json({ ok: true, data: simulator.getStats() });
}
