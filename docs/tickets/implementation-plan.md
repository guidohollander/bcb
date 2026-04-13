# Implementation Plan

## Navigation structure (portal/dashboard-first)

- Dashboard (portal)
  - New Case, Continue Open Cases
  - Today’s Alerts, Specimen Rejections (Pareto)
  - Critical Call Turnaround, Protocol Versions
  - Quick actions: Triage, Screening, Anticoagulant, DIC Scoring, Major Hemorrhage
- Cases
  - List → Detail → Edit/Archive → Audit Timeline
- Workflows
  - Specimen Integrity (triage checklist)
  - Screening Interpretation (PT/aPTT patterns, TT/anti-Xa, mixing)
  - Anticoagulant Interference (DOAC/UFH/VKA helper, LA safeguards)
  - DIC Scoring (eligibility → score → trends)
  - Major Hemorrhage Support (rapid mode, timers, repeat labs, triggers, call log)
- Docs (in-app, MDX) and Config/Admin (ranges/thresholds/protocols)
- Reports (Pareto, Run charts, Unit consistency dashboard)

## Entry points

- Primary: Dashboard quick actions and cards
- Secondary: Global nav (sidebar/header), breadcrumbs, contextual links (Docs ↔ Workflows, Reports ↔ Cases)

## User journeys (complete flows)

1. Create Consult: Dashboard → New Case → Intake → Specimen gate → Scenario selection → Module workflow → Outputs → Close case
2. Handle Alert: Dashboard → Alerts → Case detail → Escalation steps → Call log → Close
3. Quality Review: Dashboard → Reports → Pareto/Run charts → Drill to filtered Case list → Case detail
4. Update Protocols: Dashboard → Config → Edit ranges/thresholds → Version bump → Cache bust → Visible in UI

## Dashboard/portal design

- Cards for actions and status; report widgets (Pareto, turnaround); protocol/version panel; alerts list with deep links

## Multi-level structure

Dashboard → Module Home → List/Overview → Detail → Edit/Create → Related (Docs/Reports/Cases) → Admin/Config

## Implementation ordering

1. Foundations (tooling, UI shell, data layer, docs infra)
2. Cases entity (data model, API, list/detail/edit, audit)
3. Workflows (triage → screening → anticoagulant → DIC → hemorrhage)
4. Reports and Docs
5. Config/Admin + caching
6. Quality gates (tests, a11y, performance, security)

## Dependencies overview

- Tooling baseline precedes all UI/API work
- Data models precede APIs; APIs precede UI for lists/detail
- Rules-services precede workflow UIs
- Config/admin precedes rules that read site ranges/thresholds
- Reports depend on data capture in cases/workflows

References: ADR-0001-architecture.md, docs/canon/project.canon.md (ux-structure, domains)
