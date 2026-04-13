// CHG-0071: Simulator control endpoint
import { NextRequest, NextResponse } from 'next/server';
import { getOrCreateService } from '@/lib/simulator/singleton';
import type { SpeedMode, ScenarioWeight, InjectorChoice } from '@/lib/simulator/types';

export const dynamic = 'force-dynamic';

type ControlAction =
  | 'start'
  | 'stop'
  | 'pause'
  | 'resume'
  | 'setSpeed'
  | 'setMix'
  | 'inject'
  | 'resetStats'
  | 'deleteSynthetic';
interface ControlBody {
  action: ControlAction;
  speed?: SpeedMode;
  mix?: ScenarioWeight[];
  injectScenario?: InjectorChoice;
}

export async function POST(request: NextRequest) {
  try {
    const body: ControlBody = await request.json();
    const simulator = await getOrCreateService();

    switch (body.action) {
      case 'start':
        simulator.start(body.speed ?? simulator.getStats().speedMode);
        break;
      case 'stop':
        simulator.stop();
        break;
      case 'pause':
        simulator.pause();
        break;
      case 'resume':
        simulator.resume();
        break;
      case 'setSpeed':
        if (body.speed) simulator.setSpeed(body.speed);
        break;
      case 'setMix':
        if (body.mix) simulator.setMix(body.mix);
        break;
      case 'inject': {
        const ok = await simulator.injectNow(body.injectScenario ?? 'RANDOM');
        if (!ok) {
          return NextResponse.json({ ok: false, error: 'INJECTION_FAILED' }, { status: 500 });
        }
        break;
      }
      case 'resetStats':
        simulator.resetStats();
        break;
      case 'deleteSynthetic': {
        const { getOrCreatePurge } = await import('@/lib/simulator/purge');
        const purgeService = await getOrCreatePurge();
        const deleted = await purgeService.deleteAllSynthetic();
        simulator.resetStats();
        return NextResponse.json({ ok: true, data: { deleted, ...simulator.getStats() } });
      }
      default:
        return NextResponse.json({ ok: false, error: `Unknown action: ${(body as unknown as Record<string, unknown>).action}` }, { status: 400 });
    }

    return NextResponse.json({ ok: true, data: simulator.getStats() });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ ok: false, error: 'CONTROL_FAILED', message }, { status: 500 });
  }
}
