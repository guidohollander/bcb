# CHG-0071 / TKT-0085: Case Inbound Simulator

## Summary
Built a realistic LIS feed simulator that auto-generates clinically plausible coagulation cases through the real `POST /api/cases` ingestion path, with admin controls at `/admin/simulator`.

## Files Created

### Simulator Engine (`src/lib/simulator/`)
| File | Purpose |
|------|---------|
| `types.ts` | All shared types (states, modes, config, stats) |
| `shared-helpers.ts` | Clinical constants (providers, locations, reference ranges) |
| `gen-screening.ts` | Screening scenario generator (4 patterns, weighted) |
| `gen-anticoagulant.ts` | DOAC/Heparin/Warfarin/LMWH interference generator |
| `gen-specimen.ts` | Specimen quality flags (HCT/underfill/clot/hemolysis/line-draw) |
| `gen-dic.ts` | ISTH-scored DIC generator (non-overt to overt established) |
| `gen-hemorrhage.ts` | Critical major hemorrhage generator (with MTP triggers) |
| `scenario-factory.ts` | Factory map exporting all generators + weighted random |
| `timer.ts` | Jittered interval timing with state management |
| `simulator-service.ts` | State machine (start/stop/pause/resume/speed/inject) |
| `singleton.ts` | Global singleton for service lifecycle |
| `purge.ts` | Synthetic case deletion utility |
| `index.ts` | Barrel exports |

### API Routes (`src/app/api/simulator/`)
| Route | Method | Purpose |
|-------|--------|---------|
| `/api/simulator/status` | GET | Query current stats |
| `/api/simulator/control` | POST | Start/stop/pause/resume/setSpeed/inject/resetStats/deleteSynthetic |
| `/api/simulator/inject` | POST | Direct case injection |

### Admin UI (`src/app/admin/simulator/`)
| File | Purpose |
|------|---------|
| `page.tsx` | Server component with shell |
| `simulator-client.tsx` | Full control panel with live stats |

## Architecture

```
┌─────────────────────────────┐
│  Admin UI /admin/simulator  │
│  (React client, poll 3s)    │
└─────────────┬───────────────┘
              │ POST /api/simulator/control
              │ GET  /api/simulator/status
              ▼
┌─────────────────────────────┐
│  SimulatorService (singleton)│
│  State: STOPPED/RUNNING/PAUSED│
│  Timer: randomized jitter    │
└─────────────┬───────────────┘
              │ CaseService.createCase()
              ▼
┌─────────────────────────────┐
│  POST /api/cases            │
│  (same path as real LIS)    │
└─────────────┬───────────────┘
              │
              ▼
┌─────────────────────────────┐
│  MongoDB (real case data)   │
└─────────────────────────────┘
```

## Speed Modes
| Mode | Interval |
|------|----------|
| slow-demo | 5–12 minutes (random) |
| normal | 2–8 minutes (random) |
| busy-shift | 30–120 seconds (random) |
| stress-test | 5–20 seconds (random) |

## Scenario Mix
- 45% Abnormal Screening
- 25% Anticoagulant Question
- 15% Specimen Integrity Caution
- 10% Suspected DIC
- 5% Major Hemorrhage

## Synthetic Case Marking
- Patient IDs: `SIM-SCR-*`, `SIM-AC-*`, `SIM-SPEC-*`, `SIM-DIC-*`, `SIM-HEM-*`
- `internalComputed.flags`: includes `"SYNTHETIC"`
- `externalData.source`: `"Simulator"`
- Purgeable via admin panel or `deleteSynthetic` API action
