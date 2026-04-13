---
id: PRJ-COAGULATION-BUDDY
phase: mvp
source: bootstrap
---

## scope

A compact, daily “Coagulation Case Navigator” for hemostasis/transfusion practice. The tool standardizes:

- specimen integrity triage for citrate-based coagulation testing,
- interpretation/reflex logic for PT/INR, aPTT, TT, fibrinogen, anti-Xa, D-dimer (incl. mixing studies),
- anticoagulant interference handling (notably DOACs) with safeguards for LA/inhibitor pathways,
- DIC scoring (ISTH-style) gated by clinical context,
- major hemorrhage lab support with escalation and communication logging.
  Anchored on ICSH/ISTH/CLSI/BSH/WFH/ESICM guidance; no external system interfaces at this stage.

## domains

### frontend

- Case intake UI capturing External data: identifiers, context, anticoagulant exposure/timing, specimen metadata, analyzer/LIS results.
- Early scenario classification: abnormal screen | anticoagulant question | major hemorrhage | suspected DIC.
- Specimen Integrity Triage module: tube type/ratio, fill %, clots, line-draw contamination risk, time-to-processing, hematocrit adjustment gate.
- Screening Interpretation module: patterns (isolated aPTT, isolated PT/INR, both) with prompts for TT, anti-Xa, and mixing studies (immediate + incubated logic).
- Anticoagulant Interference module: DOAC/UFH/VKA guidance; blocks incompatible testing; TT and anti-Xa decision aids.
- DIC Scoring wizard: eligibility confirmation + inputs (platelets, PT/INR, fibrin markers, fibrinogen) + standardized output.
- Major Hemorrhage support mode: checklist, repeat-testing cadence, component trigger visibility, call-log capture.
- Outputs: standardized interpretive comments, alerts, escalation steps, and printable/archivable consult note.
- Quality views for routine review: Pareto of rejection reasons; run charts of critical-call turnaround; unit-consistency dashboard for D-dimer.
- Accessibility-first, keyboard-friendly UI; labels show local reference ranges, assay/platform notes, and protocol versions.
- Technology stack (frontend): Next.js 15 App Router, React 18, TypeScript (strict), Tailwind CSS, Radix UI primitives (a11y), MDX via Contentlayer for in-app docs, Visx for charts, TanStack Query for server data, Zustand for local UI state, Zod for schema/validation.
- Component/route structure: App Router with route groups
  - app/(portal)/dashboard
  - app/(cases)/cases (list) and cases/[id] (detail)
  - app/(workflows)/triage, screens, anticoagulant, dic, hemorrhage
  - app/(docs)/docs/_ (MDX-powered), app/(admin)/config/_
- Data flow (frontend): forms validated with Zod; mutations via fetch to route handlers; Query caches (TanStack) invalidate on commit; charts fed by derived endpoints for KPIs.
- Workflow shortcut context: when opening workflows from Case Detail, pass `caseId` via route query and prefill workflow selectors; invalid/missing IDs must fail safe to empty selection.

### backend

- Data model separation: External data (manual entry now) vs Internal fields (ratios/scores/classifications/alerts/audit).
- Rules engine evaluating specimen gates, screening pathways, anticoagulant safeguards, DIC eligibility + scoring, and major-hemorrhage triggers.
- Calculations: PT/aPTT ratios, mixing study correction metrics (e.g., Rosner index optionally), DIC component scores.
- Configuration: site-specific reference intervals, reagent/platform notes, critical thresholds, permissible overrides with rationale.
- Persistence: case records, standardized outputs, and append-only audit trail. No LIS/EHR orders or analyzer control.
- Security/governance posture: role-gated access, minimal data retention, immutable audit, explicit unit capture (e.g., D-dimer FEU/DDU) to prevent threshold errors.
- Role propagation: use a server-readable role source for page/API authorization decisions (cookie-backed in MVP) rather than hydration-only client state.
- Technology stack (backend): Next.js route handlers (app/api/\*), Node 20 LTS, MongoDB 7 (containers), Prisma (MongoDB provider) for typed data access, Redis for ephemeral caches/locks, Zod for payload validation, Pino for structured logging.
- Service modules: rules-service (pure functions), scoring-service (DIC/mixing computations), config-service (site ranges/thresholds), audit-service (append-only log), alerting-service (escalation record + call-log capture).
- Data flow (backend):
  - Route handler → validate (Zod) → service orchestration (rules + scoring) → persist (Prisma/Mongo) → emit audit entry → return normalized payload.
  - Timestamp contract: API payload timestamps are serialized as ISO strings; UI/domain boundary parses/normalizes before rendering.
  - Config loaded from Mongo, cached in Redis with versioning; cache bust on config change.
  - All rule evaluations executed server-side; frontend never trusts client-side decisions.

### rules

- Specimen integrity triage: enforce citrate tube type/ratio; minimum fill; reject if clotted; line-draw heparin contamination safeguards; time-to-processing windows; high-hematocrit citrate adjustment gate.
- Screening interpretation:
  - Classify pattern (isolated aPTT, isolated PT/INR, both, or uninterpretable).
  - Always check anticoagulants before reflex testing; use TT/anti-Xa appropriately.
  - Mixing studies require immediate and incubated logic; do not exclude time-dependent inhibitors with immediate mix alone.
- Anticoagulant interference management: do not use PT/aPTT to quantify DOACs; avoid clot-based factor/inhibitor assays under active DOACs; LA testing blocked unless drug removed/neutralized.
- DIC scoring: gated by confirmed risk context; uses platelets, PT/INR, fibrin marker, fibrinogen; produce standardized interpretation and escalation.
- Major hemorrhage support: minimum lab set + repeat cadence; triggers for fibrinogen/platelets; required communication documentation.
- Alerts/triggers: critical fibrinogen; gross PT/aPTT prolongation; unexpected TT; generate escalation steps with who/when/what logged.

### process

- Core workflow: New case → capture External data → specimen integrity gate → scenario classification → module workflows (screening, anticoagulant, DIC, major hemorrhage) → outputs → alerts/escalation if thresholds met → finalize consult + audit.
- Case creation triggers: critical/alert values; clinician requests; major hemorrhage activation; DIC concern.
- Daily operating procedures:
  - Start-of-day: verify reference intervals, thresholds, protocol versions.
  - During shift: enforce minimum dataset completeness; prevent incompatible test pathways under anticoagulants/specimen faults.
  - End-of-day: summary of rejected specimens, critical calls/response times, anticoagulant-blocked cases; supports ISO 15189-style indicators.

## trace

- Implemented change inventory: CHG-0001 through CHG-0061 (continuous implemented series).
- TKT-0052 / CHG-0052: workflow shortcuts preserve and prefill `caseId` context across triage/screening/anticoagulant/DIC/major-hemorrhage routes.
- TKT-0057 / CHG-0057: error boundary structure aligned with Next.js App Router (`app/error.tsx` segment UI, `app/global-error.tsx` document-level fallback).
- TKT-0058 / CHG-0058: timestamp parsing boundary enforced in case detail/audit fetching to prevent Date-vs-string rendering drift.
- TKT-0059 / CHG-0059: role propagation unified toward server-readable source (cookie path added; API role extraction supports cookie-first resolution).
- TKT-0060 / CHG-0060: regression tests added for shortcut-prefill path, invalid caseId fallback, and role-gated config access behavior.
- TKT-0061 / CHG-0061: drift remediation sweep for traceability headers, canon trace normalization, and role-link consistency.
- TKT-0062 / CHG-0062: workflow command center implemented with case-aware launches, workflow status on case detail, and robust report aggregation path.
- TKT-0063 / CHG-0063: dashboard information architecture redesigned to prioritize primary actions, operational overview, and secondary analytics with lighter navigation.
- TKT-0064 / CHG-0064: new case intake now loads blank by default and sample helper generates unique identifiers for patient/MRN/encounter.
- TKT-0065 / CHG-0065: local data reseed utility enforces unique patient identifiers across existing non-archived cases.
- TKT-0066 / CHG-0066: workflow forms prefill from selected case context and auto-run primary action when sufficient data is present.
- TKT-0070 / CHG-0074: workflow modules redesigned around richer active-case context, clickable relevant-step navigation, explicit skipped-step handling, immediate strip refresh after workflow completion, and concise completed-step outcomes such as decision, pattern, score, or cadence.

## verification

- Unit: `npm run test` passes (84 tests).
- Static quality: `npm run lint` passes.
- E2E (focused chromium regression set):
  - `playwright/tests/case-detail.spec.ts`
  - `playwright/tests/screening.spec.ts`
  - `playwright/tests/specimen-triage.spec.ts`
  - `playwright/tests/major-hemorrhage.spec.ts`
  - `playwright/tests/roles.spec.ts`
  - `playwright/tests/dashboard-smoke.spec.ts`
  - `playwright/tests/final-features.spec.ts`

## ux-structure

### Portal/Dashboard

- Entry cards: New Case, Continue Open Cases, Today’s Alerts, Specimen Rejections (Pareto), Critical Call Turnaround, Protocol Versions.
- Quick actions: Start Triage, Start Screening Workflow, Start Anticoagulant Module, Start DIC Scoring, Start Major Hemorrhage Support.
- Active case header: persistent patient/specimen/assay snapshot with clickable workflow steps so module screens can stay focused on the decision task.

### Module structure

- Cases: intake, list, detail, timeline (audit), outputs.
- Specimen Integrity: triage checklist and decision result.
- Screening Interpretation: PT/aPTT patterns, TT/anti-Xa prompts, mixing study inputs/logic.
- Anticoagulant Interference: DOAC/UFH/VKA decision helper, LA/testing safeguards.
- DIC Scoring: eligibility gate + scoring + trends.
- Major Hemorrhage Support: rapid mode with timers, repeat labs, triggers, call log.
- Docs: in-app documentation (MDX) with search and cross-links to workflows.
- Config/Admin: reference intervals, thresholds, assay/platform notes, protocol versions.

### Navigation hierarchy

- Top-level: Dashboard → Cases → Workflows (Triage, Screening, Anticoagulant, DIC, Hemorrhage) → Docs → Config.
- Secondary: Cases List → Case Detail → Timeline/Outputs; Docs → Topic → Linked Workflow.

### Screen types

- Dashboard (portal), List (cases), Detail (case), Create/Edit (case, config), Wizard (workflows, shared case-aware shell with clickable step strip and skipped-step semantics), Reports (quality views), Docs Reader (MDX), Admin (config forms).

### User journeys

- Create consult: Dashboard → New Case → Intake → Specimen Integrity gate → Scenario selection → Complete module → Generate outputs → Close case.
- Handle alert: Dashboard → Alerts → Case detail → Escalation steps → Call log → Close.
- Review quality: Dashboard → Reports → Pareto/Run charts → Drill to cases.
- Update protocols: Dashboard → Config → Edit ranges/thresholds → Version bump → Cache bust.

### Related data visibility

- Case detail shows: External data, derived ratios/scores, rule outcomes, alerts, outputs, and audit timeline.
- Cross-links: From Docs topics to the relevant workflow step; from Reports to filtered Case lists.
