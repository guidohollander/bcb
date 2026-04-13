// CHG-0071: Direct case injection endpoint
import { NextRequest, NextResponse } from 'next/server';
import { getOrCreateService } from '@/lib/simulator/singleton';
import type { InjectorChoice } from '@/lib/simulator/types';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { scenario?: InjectorChoice };
    const simulator = await getOrCreateService();
    const ok = await simulator.injectNow(body?.scenario ?? 'RANDOM');

    if (!ok) {
      return NextResponse.json({ ok: false, error: 'INJECTION_FAILED' }, { status: 500 });
    }

    return NextResponse.json({ ok: true, data: simulator.getStats() });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ ok: false, error: 'INJECT_FAILED', message }, { status: 500 });
  }
}
