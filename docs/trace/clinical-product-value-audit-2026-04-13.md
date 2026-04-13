# Clinical Product Value Audit

Date: 2026-04-13
Scope: dashboard, case detail, workflow navigation, workflow forms, new-case intake
Basis: current canon, TKT-0062, TKT-0063, TKT-0070, current implementation, and external clinical guidance
Status: evaluation only, no redesign approved yet

## Overall assessment

The product already has a strong clinical core:

- active case context reduces re-selection burden
- workflow modules produce clinically recognizable decisions
- specimen, screening, anticoagulant, DIC, and hemorrhage logic are separated clearly
- quality review is present instead of being treated as an afterthought

The biggest remaining gap is not lack of breadth. It is that several surfaces still feel like software screens rather than a bench-ready interpretation companion. To become a tool that surprises a clinical chemist with how complete and useful it is, the next step is to make every screen answer three questions immediately:

1. What is the clinical question?
2. What is the current safest next action?
3. What evidence, caveat, or blocker matters right now?

## Evidence anchors

- Preanalytical handling remains the highest-risk phase in hemostasis testing, especially around identification, collection, transport, and handling.
- Mixing studies remain useful but are not fully standardized, and immediate correction alone does not safely exclude inhibitors.
- PT and aPTT may be prolonged by DOACs in assay-dependent ways and should not be used to infer DOAC concentration; immunoassays are generally unaffected.
- D-dimer reporting variability, especially FEU versus DDU, remains a recognized patient-safety risk.
- Major bleeding guidance emphasizes early repeated monitoring, rapid coagulation support, fibrinogen and platelet targets, and anticoagulant reversal pathways when relevant.

## Surface-by-surface evaluation

### 1. New case intake

Current value:

- Good minimum capture of identifiers, scenario, anticoagulant exposure, specimen metadata, and initial assays
- Local draft saving is practical and appropriate for real bench interruption
- D-dimer mismatch acknowledgment is a strong safety feature

Current limitation:

- Intake still asks the user to choose a scenario too early, before the real laboratory question is framed
- It captures broad anticoagulant and specimen facts, but not enough provenance for high-confidence interpretation
- Several fields that matter clinically are collapsed into coarse booleans

High-value improvement:

- Replace “scenario first” with “reason for consult” plus machine-suggested scenario
- Capture the question being answered, for example: unexpected prolonged aPTT, possible DOAC interference, active bleeding support, possible DIC
- Add structured provenance fields:
  - specimen source: venipuncture, central line, peripheral line
  - exact hematocrit when high-Hct adjustment is relevant
  - centrifugation/processing delay when available
  - assay platform or method for key tests when available
  - medication history source confidence: chart, patient, nurse, pharmacy, unknown

Codebase impact:

- `src/components/cases/new-case-wizard.tsx`
- `src/components/cases/new-case-wizard-schema.ts`
- `src/lib/services/case-validation.ts`
- `src/domains/cases/types.ts`
- `prisma/schema.prisma`
- seed/simulator paths that generate representative cases

Implementation complexity: medium to high
Clinical value: very high

### 2. Case detail

Current value:

- The new clinical case detail is better than the older raw-json-oriented detail
- It already summarizes pattern, blocker, output state, assays, specimen, clinical context, alerts, and output

Current limitation:

- It is still a dossier more than a working interpretation board
- The most important clinical sentence is missing: the current interpretation in one line
- Provenance and freshness are not explicit enough
- Some older case-detail code still exists and represents a competing model

High-value improvement:

- Make the top of case detail read like a signed-out bench summary:
  - question
  - current interpretation
  - current blocker
  - current next action
- Add “data verified” cues:
  - anticoagulant history source and time
  - assay timestamp
  - specimen collection-to-processing interval
- Keep the technical evidence accordion, but treat it as supporting evidence rather than the main case view

Codebase impact:

- `src/components/cases/clinical-case-detail.tsx`
- likely retirement or further de-emphasis of `src/components/cases/case-detail-sections.tsx`
- shared display helpers in `src/components/cases/cases-list-view-model.ts`

Implementation complexity: medium
Clinical value: high

### 3. Global workflow navigation and workflow landing

Current value:

- The global active-case header and clickable strip are now the right direction
- Relevant steps are visible, skipped steps are explicit, and step outcomes are clinically meaningful

Current limitation:

- `/workflows` still duplicates logic that now belongs to the global case header
- The landing screen still behaves partly like a module directory, not a workload queue

High-value improvement:

- Keep the global strip as the canonical workflow navigator
- Convert the workflow landing page into a queue and launch surface:
  - cases blocked in specimen review
  - cases ready for screening
  - anticoagulant-sensitive cases
  - suspected DIC cases
  - active hemorrhage support cases
- Remove duplicate stage logic from the workflow landing page and reuse `src/lib/workflow-navigation.ts` everywhere

Codebase impact:

- `src/app/workflows/clinical-workflows.tsx`
- `src/lib/workflow-navigation.ts`
- case-list view models or a dedicated workflow summary endpoint

Implementation complexity: medium
Clinical value: high

### 4. Specimen Integrity form

Current value:

- Strong first-gate behavior
- Decision and override output are clinically understandable
- Auto-run from case context is appropriate

Current limitation:

- It still asks the bench user to edit facts that should mostly belong to the case record
- High hematocrit is only a flag, not an actual numeric context
- Draw contamination risk is too compressed into “line draw”

High-value improvement:

- Keep the form mainly as a review-and-confirmation step
- Move most static specimen facts into the case header or case record
- Add focused structured inputs only where a bench decision is being made:
  - exact hematocrit if relevant
  - central-line or heparinized line source
  - recollect reason
  - discrepancy note between LIS/intake and bench observation

Codebase impact:

- specimen metadata shape in `src/domains/cases/types.ts` and `prisma/schema.prisma`
- `src/components/workflows/specimen-triage-form.tsx`
- specimen integrity rules and tests

Implementation complexity: medium
Clinical value: high

### 5. Screening Interpretation form

Current value:

- High-value core module
- Mixing-study support is present again
- Workflow output now communicates pattern correctly, including normal

Current limitation:

- Decision inputs are still binary abstractions of PT and aPTT prolongation
- The module does not yet present confidence, pattern explanation depth, or a persisted next-test plan in a first-class way
- Numeric context and prior-change interpretation are underused

High-value improvement:

- Treat screening as “pattern plus planned next test,” not just “pattern only”
- Persist and display:
  - confidence
  - recommended next test
  - mixing required now versus later
  - inhibitor caution when immediate mix corrects but incubated interpretation remains relevant
- Use actual values and reference context where available instead of only binary prolonged/not prolonged

Codebase impact:

- `src/components/workflows/screening-form.tsx`
- `src/lib/rules/screening.ts`
- `src/lib/workflows/orchestrator.ts`
- `src/domains/cases/types.ts`
- `prisma/schema.prisma`

Implementation complexity: medium
Clinical value: very high

### 6. Anticoagulant Interference form

Current value:

- Clinically the strongest module after screening
- It explicitly blocks unsafe interpretation pathways
- The persisted outcome is simple and useful

Current limitation:

- The gate is still too generic for real specialist decision-making
- The user is not asked which specific assay family is being protected
- The output does not yet distinguish measured drug effect from uncertain history cleanly enough

High-value improvement:

- Frame the task as “Can I proceed with this assay family?”
- Add structured requested-test categories:
  - lupus anticoagulant
  - clot-based factor assays
  - inhibitor assays
  - anti-Xa or drug level
  - thrombin-based testing
- Show safe alternatives explicitly when blocked

Codebase impact:

- `src/components/workflows/anticoagulant-form.tsx`
- `src/lib/rules/anticoagulant.ts`
- anticoagulant workflow typing and persistence
- comment template logic

Implementation complexity: medium
Clinical value: very high

### 7. DIC form

Current value:

- Clear overt-score calculator
- Good for basic ISTH-style overt DIC support

Current limitation:

- The module is currently too narrow for modern practice
- A boolean eligibility flag is not enough context
- Trend support is explicitly a placeholder

High-value improvement:

- Evolve from “DIC Scoring” to “DIC Assessment”
- Capture structured context:
  - sepsis
  - trauma
  - obstetric
  - malignancy
  - other
- Preserve overt ISTH score, but add trend and interpretation context
- Make trend a real feature, not a placeholder

Codebase impact:

- `src/components/workflows/dic-form.tsx`
- `src/lib/rules/dic-scoring.ts`
- `src/domains/cases/types.ts`
- `prisma/schema.prisma`
- intake clinical-context model

Implementation complexity: high
Clinical value: very high

### 8. Major Hemorrhage Support form

Current value:

- The timer, cadence, and call log are the right primitives
- It already feels more operational than most MVP hemorrhage widgets

Current limitation:

- It is still too manual and too generic for a true lab-support board
- The current lab package is incomplete
- Reversal strategy and communication tasks are not explicit enough

High-value improvement:

- Recast it as an MHP lab support board with:
  - current lab set
  - next lab due
  - fibrinogen threshold cue
  - platelet threshold cue
  - calcium cue
  - anticoagulant reversal cue when relevant
  - structured communications log
- Separate “lab monitoring,” “blood product support,” and “critical communication” visually

Codebase impact:

- `src/components/workflows/major-hemorrhage-form.tsx`
- hemorrhage rule/service logic
- call-log typing in `src/domains/cases/types.ts` and `prisma/schema.prisma`
- potentially intake or case context for reversal-agent relevance

Implementation complexity: high
Clinical value: very high

### 9. Dashboard and quality review

Current value:

- The dashboard already has enough structure to become good
- Quality review belongs in the product and should stay
- D-dimer consistency monitoring is genuinely valuable

Current limitation:

- Several dashboard panels are placeholders or scenario proxies rather than true operational aids
- “Queue by scenario” is not the same as “queue by workflow state”
- Some analytics currently occupy more visual and cognitive space than they justify during active work

High-value improvement:

- Make the primary dashboard about today’s work:
  - blocked in specimen review
  - ready for screening
  - anticoagulant-blocked
  - DIC assessment pending
  - hemorrhage support active
  - outputs pending
- Keep reports, but compress them visually and enrich them with workflow-aware drilldowns
- Remove or backfill placeholders such as specimen-quality and communications panels

Codebase impact:

- `src/components/dashboard/clinical-dashboard.tsx`
- report aggregation endpoints and view models
- likely a new workflow-summary aggregation instead of scenario-only summaries

Implementation complexity: medium
Clinical value: high

## Current codebase risks discovered during audit

- Screening persistence recently moved to support `NORMAL`, but Prisma schema also needs to allow `NORMAL` in `ScreeningPattern` to keep storage and runtime in sync.
- The workflow landing page duplicates workflow-state logic instead of using the shared navigation model.
- The dashboard still contains placeholder or proxy panels that dilute trust.
- DIC trend is still explicitly a placeholder, which is acceptable for MVP only if it is visually de-emphasized.

## Recommended order of execution

1. Unify workflow navigation and dashboard queue logic around real workflow state rather than scenario proxies.
2. Upgrade intake to capture the clinical question and provenance, not just identifiers plus coarse scenario.
3. Deepen Screening and Anticoagulant into first-class interpretive modules with explicit next-test planning.
4. Rebuild DIC into a context-aware assessment module with real trend handling.
5. Recast Major Hemorrhage into an operational lab-support board.

## Implementation Tickets Created

### Urgent Codebase Risks (MVP Phase)
- [[TKT-0075]] - Fix Screening Pattern Persistence Schema Mismatch (Critical)
- [[TKT-0076]] - Remove Duplicate Workflow Logic from Landing Page (High)
- [[TKT-0077]] - Remove Dashboard Placeholder Panels (High)

### High-Value Medium Complexity (MVP Phase)
- [[TKT-0078]] - Unify Workflow Navigation and Dashboard Queue Logic (High)
- [[TKT-0079]] - Enhance Case Detail with Clinical Summary (High)
- [[TKT-0080]] - Deepen Screening Interpretation with Next-Test Planning (High)
- [[TKT-0081]] - Enhance Anticoagulant Interference with Assay-Specific Guidance (High)

### Medium Value (MVP Phase)
- [[TKT-0082]] - Upgrade New Case Intake with Clinical Question and Provenance (Medium)
- [[TKT-0083]] - Refine Specimen Integrity Form as Review-and-Confirmation (Medium)

### High Complexity (Future Phases)
- [[TKT-0084]] - Evolve DIC Scoring to DIC Assessment Module (Low, Greenfield Phase)
- [[TKT-0085]] - Recast Major Hemorrhage as MHP Lab Support Board (Low, Greenfield Phase)

## Cost-Effective Implementation Strategy

**Phase 1 (Immediate - Codebase Risks):** Fix schema mismatches and remove technical debt
**Phase 2 (High-Value Wins):** Workflow navigation, screening, anticoagulant enhancements
**Phase 3 (Core Experience):** Case detail, intake improvements
**Phase 4 (Future):** DIC and hemorrhage modules

## Source links

- Canon: `docs/canon/project.canon.md`
- Workflow redesign ticket: `docs/tickets/TKT-0070.md`
- Workflow redesign change: `docs/changes/CHG-0074.md`
- Workflow command center ticket/change: `docs/tickets/TKT-0062.md`, `docs/changes/CHG-0062.md`
- Dashboard ticket/change: `docs/tickets/TKT-0063.md`, `docs/changes/CHG-0063.md`
- Preanalytical update: https://pubmed.ncbi.nlm.nih.gov/37204702/
- Mixing studies review: https://pubmed.ncbi.nlm.nih.gov/36055261/
- ADLM DOAC testing guidance: https://academic.oup.com/jalm/article/10/6/1675/8296999
- D-dimer harmonization proposal: https://cdn.ymaws.com/www.isth.org/resource/resmgr/ssc/ssc_admin/D-dimer_Harmonization_Propos.pdf
- European major bleeding/coagulopathy guideline summary: https://irp.cdn-website.com/0769a4b9/files/uploaded/GUIDELINE%20EUROPEU.pdf
