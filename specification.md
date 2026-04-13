# A Compact Daily Coagulation Companion for Hemostasis and Transfusion Practice

## Executive summary

A clinic chemist (hematology + transfusion) is repeatedly asked to make fast, high-consequence judgments about coagulation (“bloedstolling”) results: whether a specimen is trustworthy, what additional tests (if any) are justified, how anticoagulants (especially DOACs) distort results, and when abnormal patterns must trigger immediate escalation (major hemorrhage, DIC, inhibitors such as acquired FVIII inhibitors). These decisions are frequent because PT/INR and aPTT are among the most commonly ordered coagulation screening assays and serve as gateways to many downstream “special coagulation” investigations. citeturn13view0turn11view1

This report recommends a **compact, daily “Coagulation Case Navigator”**: a pocket/bench-top decision-and-workflow tool used at the lab/consultation boundary to standardize **specimen acceptance**, **interpretation of screening tests**, **reflex decision logic** (mixing studies, TT/anti-Xa selection, DIC scoring), and **communication/escalation**. The clinical value proposition targets the most failure-prone steps (pre-analytical integrity and interpretive consistency), because pre-analytical variables can create factitious coagulation values that directly lead to misdiagnosis, improper dosing, and improper treatment if not recognized. citeturn13view0turn25view2

The recommended tool is anchored on widely adopted professional guidance from: entity["organization","International Council for Standardization in Haematology","haematology standards body"] (ICSH), entity["organization","International Society on Thrombosis and Haemostasis","thrombosis hemostasis society"] (ISTH), entity["organization","Clinical and Laboratory Standards Institute","lab standards org"] (CLSI), entity["organization","British Society for Haematology","uk hematology society"] (BSH), entity["organization","World Federation of Hemophilia","hemophilia global org"] (WFH), and entity["organization","European Society of Intensive Care Medicine","intensive care society"] (ESICM), with laboratory safety considerations informed by entity["organization","College of American Pathologists","pathologists organization"] (CAP) and DOAC-related assay guidance from entity["organization","Association for Diagnostics & Laboratory Medicine","lab medicine association"] (ADLM). citeturn13view0turn25view1turn27view0turn38view0turn21view0

From a governance perspective, any tool that **processes/creates patient-specific medical information** and **suggests actions** may cross into medical-device software territory, so classification should reference entity["organization","Medical Device Coordination Group","eu medical device guidance"] guidance on software qualification/classification under EU MDR/IVDR. citeturn30view0turn35view0

## Clinical and operational problem

Coagulation work sits at a unique intersection of **high ordering volume**, **high pre-analytical fragility**, and **interpretive ambiguity**.

First, **ordering frequency and cognitive load**: PT and aPTT are repeatedly used for broad screening, peri-procedural workups, anticoagulant monitoring (INR for VKAs; aPTT/anti-Xa strategies for UFH), and as entry points to specialized assays. Multiple professional sources emphasize how central and frequent these assays are, and how reporting/interpretation variation can confuse clinicians. citeturn13view0turn11view1turn36view0

Second, **pre-analytical failure modes are common and consequential**. Coagulation assays are unusually sensitive to collection and handling: citrate tube fill, hematocrit-related citrate adjustment, clot presence, heparin contamination from lines, and time-to-processing can change results materially. citeturn13view0turn13view1turn25view2 When these issues are missed, the literature explicitly links them to “factitious” values and downstream patient mismanagement (misdiagnosis and improper treatment). citeturn13view0 Observational data across hospital laboratories show non-trivial pre-analytical error rates and recurring error types (e.g., clotting, hemolysis, and insufficient sample), with a notable share occurring in ED/OR/critical settings where coagulation decisions are time-sensitive. citeturn15view0

Third, **interpretation complexity is rising with anticoagulant use**. DOACs can affect PT/aPTT unpredictably (assay/platform dependent), making PT/aPTT unreliable for estimating DOAC concentration; they also distort many clot-based factor/inhibitor tests and can yield false patterns (e.g., pseudo-inhibitor effects). citeturn27view0turn11view1 For dabigatran specifically, thrombin time is highly sensitive and a normal TT can help rule out dabigatran in some contexts, but interpretation requires explicit algorithmic guardrails. citeturn27view0 For lupus anticoagulant (LA) workups, anticoagulants (UFH/LMWH/VKA/DOAC) create false-positive and false-negative risks; authoritative ISTH SSC communications explicitly caution against LA testing on DOACs unless DOACs are removed/neutralized and emphasize documenting anticoagulation history. citeturn28view0turn8view1

Fourth, **high-stakes coagulation scenarios require rapid, standardized escalation**. Major hemorrhage care depends on timely lab–clinical coordination and quickly actionable triggers for components (platelets, fibrinogen/cryoprecipitate, plasma), with guidance emphasizing that fibrinogen may be the first factor to fall to critical levels and providing explicit trigger concepts (e.g., fibrinogen <1.5 g/L; higher in obstetrics). citeturn22view0turn37view1 Trauma guidelines also stress that a structured diagnostic/therapeutic approach reduces preventable deaths and note that a substantial fraction of severe trauma patients arrive coagulopathic. citeturn19view0 DIC and sepsis-induced coagulopathy add another interpretive layer, requiring multivariate scoring (platelets + PT + fibrin markers + fibrinogen) and explicit restriction to patients with relevant risk factors. citeturn21view0

**Consequences if pain points persist** include: delayed surgery/procedures due to untriaged abnormal screens, inappropriate transfusion/hemostatic therapy due to spurious results, missed inhibitors (e.g., time-dependent FVIII inhibitors), and unsafe discharge/management decisions when D-dimer units/thresholds are misapplied. citeturn13view0turn25view1turn38view0turn27view0

## Target users, settings, and high-value use cases

The primary target user is the **clinic chemist** (hematology/transfusion specialization) acting as: (1) medical/laboratory consultant for hemostasis interpretations, (2) steward of coagulation testing quality (pre-analytics + harmonization), and (3) escalation node for major hemorrhage/DIC/inhibitors.

Secondary users (same tool, role-gated) are senior hemostasis technologists and transfusion-lab leads who manage urgent contact loops and specimen acceptance criteria. This matches major hemorrhage guidance stressing multidisciplinary coordination between laboratories and clinical departments to enable timely, targeted transfusion support. citeturn7view1turn22view0turn19view0

High-value, frequent use cases that justify a “daily tool” include:

**Specimen acceptance and pre-analytical triage (high frequency, high ROI).** The tool standardizes “accept/hold/recollect” decisions on citrate specimens, including minimum fill requirements, clot detection, time since draw, indwelling-line heparin contamination risk, and hematocrit-triggered citrate adjustment. citeturn13view1turn25view2turn13view0

**Abnormal screening test workup (very high frequency).** The tool drives a consistent approach to isolated prolonged aPTT, isolated prolonged PT/INR, or both prolonged, with explicit branching for anticoagulant exposure, TT/anti-Xa selection, and mixing studies. Mixing studies are a standard discriminator between factor deficiency and inhibitors, and authoritative WFH content emphasizes that time/temperature-dependent inhibitors require incubated mixing logic. citeturn25view0turn25view1

**Anticoagulant interference management (increasing frequency).** DOACs affect routine and specialized coagulation testing and can generate misleading factor and inhibitor results; the tool ensures that medication timing and assay selection are made explicit and documented. citeturn27view0turn28view0turn11view1

**DIC recognition and scoring (moderate frequency, high-risk).** The tool calculates/updates ISTH-style scores only when the user confirms appropriate clinical risk context and uses routine lab values (platelets, PT, fibrin markers, fibrinogen) to produce standardized outputs and escalation triggers. citeturn21view0

**Major hemorrhage laboratory support (lower frequency, “must-not-fail”).** A guided workflow enforces repeat-testing cadence, component triggers, communication roles, and clear “who was told what, when” documentation; this aligns with major hemorrhage materials emphasizing protocol familiarity, training/drills, and transfusion triggers tied to coagulation results. citeturn22view0turn7view1turn19view0

## Comparative concepts and recommended compact tool

### Three compact tool concepts compared

| Concept                                      | What it is                                                                                                                                                                                       | Best-fit daily value                                                                     | Key strengths                                                                                           | Key limitations                                                                                                 |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| **Coagulation Case Navigator** (recommended) | A compact “case-based” decision + documentation tool spanning pre-analytics, screening interpretation, anticoagulant interference, mixing studies, DIC scoring, and major hemorrhage lab support | Broadest daily coverage: specimen triage + abnormal screens + anticoagulant interference | Reusable across most consults; standardizes escalation; reduces repeated cognitive work and variability | Needs disciplined scope boundaries to avoid “clinical autopilot” risk; requires local calibration of thresholds |
| Major Hemorrhage Lab Companion               | A rapid, timer-driven protocol tool for MHP/MTP lab support (repeat labs, triggers, communication checklist)                                                                                     | Very high value per event but fewer events                                               | Great for “must-not-fail”; reinforces communication and component triggers                              | Narrow scope; may sit unused on quiet days                                                                      |
| Anticoagulant Interference Advisor           | A focused DOAC/UFH/VKA interference and assay-selection guide with interpretive comment templates                                                                                                | Increasingly common consult driver (DOACs)                                               | Reduces false interpretations in factor/LA testing; forces documentation of drug/timing                 | Misses the largest everyday pain point (specimen integrity + generic abnormal screen workups)                   |

The **recommended option is the Coagulation Case Navigator** because it captures the highest-frequency work (screening tests + specimen integrity) while still supporting the highest-risk workflows (major hemorrhage, DIC, inhibitors). This aligns with the literature emphasizing: (a) the centrality/frequency of PT/aPTT, (b) pre-analytical variables as a major determinant of accuracy and patient safety, and (c) modern anticoagulant effects as a recurring interpretive trap. citeturn13view0turn11view1turn27view0turn25view2

### Why this is a “golden egg” tool used often

A “golden egg” tool must be (1) opened repeatedly each day, (2) deliver value in under a minute, and (3) prevent errors that are otherwise costly to unwind. Coagulation meets these criteria:

- PT/aPTT are among the most frequently ordered screening tests and are used across many indications. citeturn13view0turn11view1
- Pre-analytical errors and integrity issues are common enough that a standardized acceptance workflow prevents repeat draws, delayed decisions, and patient mismanagement due to factitious results. citeturn13view0turn15view0turn25view2
- Anticoagulant interference—especially DOAC-related distortion—can make common tests (PT/aPTT, one-stage factor assays) misleading, creating repeated consult demand and high risk if mishandled. citeturn27view0turn28view0turn11view1
- High-stakes events (major hemorrhage, DIC) require protocolized lab–clinical coordination and numeric triggers, where standardization reduces delay and variability. citeturn22view0turn21view0turn19view0

## System scope, boundaries, and primary workflow

### Scope

The Coagulation Case Navigator is a **decision-support and operational standardization tool** for coagulation-related laboratory practice and chemist consultation. It supports:

- pre-analytical specimen integrity decisions for citrate-based coagulation testing,
- interpretation and reflex-workup logic for PT/INR, aPTT, TT, fibrinogen, anti-Xa, D-dimer (and selected add-ons such as mixing study results),
- standardized communication outputs (interpretive comments, call logs, escalation notes),
- calculable composite outputs (e.g., ISTH-style DIC score) when clinically appropriate. citeturn13view0turn21view0turn27view0turn38view0

### Boundaries

The tool explicitly does **not**:

- place orders in a LIS/EHR, authenticate identity, or replace analyzer flags,
- provide autonomous treatment orders (e.g., “give PCC”); it provides laboratory-consult decision logic and escalation prompts,
- override local policy on critical values; it enforces that local thresholds are configured and displayed,
- interpret patient status without user-confirmed clinical context (e.g., DIC scoring only if risk factors present). citeturn21view0turn30view0

### External vs internal data separation

Because **no external interfaces exist now**, all “external data” items are manually entered (or copied) today, but are still labeled **External data** to preserve a clean boundary for future interfacing.

- **External data**: patient identifiers, clinical context, medication exposure, sample metadata, and analyzer/LIS results.
- **Internal fields**: tool-generated ratios/scores, classification labels, rule outcomes, alerts, audit trails, and standardized text outputs.

This separation is also important for regulatory reasoning: the more the tool **creates or modifies patient-specific medical information** and proposes action, the more likely it is to meet medical-device software qualification criteria under MDR/IVDR guidance. citeturn30view0turn35view0

### Main workflow as a mermaid flowchart

```mermaid
flowchart TD
  A[Trigger: New coagulation case] --> B[Capture External data: context + meds + specimen metadata + key results]
  B --> C{Specimen integrity OK?}
  C -- No --> C1[Output: Reject/Hold + recollection instructions + escalation if urgent]
  C -- Yes --> D{Scenario classification}
  D -->|Abnormal PT/aPTT screen| E[Screen interpretation workflow]
  D -->|Anticoagulant / DOAC question| F[Interference & assay-selection workflow]
  D -->|Major hemorrhage support| G[Major hemorrhage lab support workflow]
  D -->|Suspected DIC / SIC| H[DIC scoring & trend workflow]
  E --> I[Decision: reflex tests / mixing study / comment template]
  F --> I
  G --> I
  H --> I
  I --> J{Critical alert threshold met?}
  J -- Yes --> K[Alert + escalation: call pathway + documentation]
  J -- No --> L[Finalize consult note + standardized report comment]
  C1 --> K
```

The “Scenario classification” step is deliberately early: it prevents applying a “routine” algorithm to a time-critical hemorrhage, and it prevents initiating LA or factor inhibitor pathways when DOAC interference is suspected. citeturn28view0turn27view0turn22view0

## Decision logic, rules, triggers, alerts, and daily operating procedures

### Core triggers that start a case

A “case” is created when any of the following occurs:

- **Critical/alert laboratory value** (e.g., very low fibrinogen, grossly prolonged PT/aPTT, unexpected TT prolongation). citeturn37view1turn37view0turn25view1
- **Clinician call/request** for hemostasis interpretation (typical for abnormal screens, peri-operative questions, anticoagulant status). citeturn11view1turn27view0
- **Major hemorrhage protocol activation** or transfusion lab notification requiring coordinated coagulation testing and triggers. citeturn22view0turn7view1
- **DIC concern** (ICU/sepsis/trauma/obstetrics) where multivariate scoring is clinically meaningful. citeturn21view0turn19view0

### Rule set for specimen integrity triage

These rules implement “stop-the-line” discipline because pre-analytical variables can invalidate coagulation results and lead to patient mismanagement. citeturn13view0turn25view2

1. **Tube type and ratio**: only accept properly collected citrate samples intended for coagulation assays; enforce a 9:1 blood-to-anticoagulant ratio via fill requirements. citeturn13view1turn25view2
2. **Minimum fill**: flag any citrate tube filled below the local minimum (commonly >90% filled) as high risk; default action = recollect unless a specifically approved exception pathway is documented. citeturn25view2turn13view1
3. **Clot/visible fibrin**: any clot/fibrin in a citrate sample triggers rejection/recollection (with a “cannot interpret” statement). citeturn13view1turn25view2
4. **Indwelling line/heparin contamination risk**: if drawn from a vascular access device or indwelling line, require documentation of adequate flush and discard volume; otherwise treat unexpected aPTT/TT prolongation as possible contamination and request recollection. citeturn13view1turn25view2
5. **Time-to-processing**: if sample age exceeds local stability policy, flag as unreliable; this must be explicit in the output (reject/recollect or interpret with caveat per local rules). citeturn13view1turn25view2
6. **High hematocrit adjustment**: if hematocrit >55%, the citrate volume must be adjusted; the tool enforces a structured “adjusted tube required” pathway or a documented exception where local policy allows simplified adjustment within a defined range. citeturn13view1turn25view2turn23search0

### Rule set for abnormal PT/aPTT screening interpretation

This workflow reduces variation and prevents “one-size-fits-all” mixing studies when anticoagulants are likely present.

1. **Classify pattern**:
   - isolated prolonged aPTT,
   - isolated prolonged PT/INR,
   - both prolonged,
   - “uninterpretable” due to specimen integrity failure.

   This approach reflects the established role of PT/aPTT as screening tests for hemostasis disorders and anticoagulant monitoring. citeturn11view1turn25view0

2. **Always check anticoagulant exposure status** (External data: known/suspected UFH/LMWH/VKA/DOAC; timing of last dose) before reflex testing. DOACs and heparins can create pseudo-patterns and invalidate factor/inhibitor workups. citeturn27view0turn28view0

3. **Isolated prolonged aPTT pathway (if specimen integrity OK)**:
   - Determine TT as a practical screen for heparin/dabigatran influence; if TT prolongation suggests heparin and clinical history is inconsistent, request recollection. citeturn25view0turn27view0turn25view2
   - If TT normal and no anticoagulant explanation, perform a mixing study (immediate and incubated logic per local policy) to distinguish factor deficiency vs inhibitor. citeturn25view0turn25view1turn5search18
   - **Incubation requirement**: do not rule out FVIII inhibitors based on immediate correction alone; incubated mixing is required because inhibitors can be time-dependent. citeturn25view1turn25view0

4. **Isolated prolonged PT/INR pathway**:
   - Assess VKA exposure and liver/vitamin K/DIC context; PT/INR is the preferred monitor for VKAs. citeturn11view1turn36view0
   - If both PT and aPTT abnormal or fibrinogen low and D-dimer high, route to DIC scoring workflow (below). citeturn21view0turn37view1turn36view0

5. **Both PT and aPTT prolonged pathway**:
   - Trigger “broad coagulopathy” triage: consider specimen issues, anticoagulants, massive hemorrhage dilution/consumption, DIC, severe factor deficiencies. Guidance materials emphasize that individual parameters alone are not specific for DIC and that scoring frameworks rely on multiple lab values. citeturn21view0turn22view0

### Rule set for DOAC and anticoagulant interference management

The DOAC module primarily prevents incorrect inference from PT/aPTT and blocks inappropriate specialized testing.

1. **Do not use PT/aPTT to quantify DOAC level**; correlation is unsuitable and reagent/platform sensitivity varies widely. citeturn27view0turn16view0turn11view1
2. **Avoid clot-based one-stage factor assays and inhibitor titers in active DOAC exposure** unless there is a formally approved mitigation strategy, because DOACs can falsely lower factor activities and falsely suggest inhibitors. citeturn27view0
3. **TT logic**: TT is highly sensitive to dabigatran; a normal TT can help rule out dabigatran presence in a specimen, whereas normal PT/aPTT cannot reliably exclude DOAC presence. citeturn27view0turn16view0
4. **Anti-Xa logic**: an anti-Xa assay can detect presence of factor Xa inhibitors but only a DOAC-calibrated assay yields a concentration; heparin-calibrated anti-Xa may still be useful as presence/absence context in urgent settings. citeturn27view0turn26view0
5. **LA testing safeguard**: LA testing is generally discouraged during anticoagulation because of false-positive/false-negative risk; ISTH SSC guidance explicitly recommends against attempting LA detection in patients on DOACs unless DOACs are removed/neutralized and emphasizes documenting anticoagulation on the request. citeturn28view0turn8view1

### Rule set for DIC scoring workflow

This workflow is explicitly constrained because scoring systems must only be applied when an appropriate DIC risk context exists.

1. **Eligibility gate** (External data): user must confirm an underlying disorder associated with DIC (e.g., sepsis, trauma, malignancy, obstetrics) before enabling scoring. citeturn21view0turn19view0
2. **Required inputs**: platelet count, PT (or PT-INR), fibrin marker (D-dimer/FDP), and fibrinogen. citeturn21view0
3. **Output**: a standardized score and interpretation statement (e.g., “supports overt DIC” at a defined cutoff) plus an escalation rule if thresholds are met and clinical urgency flagged. citeturn21view0
4. **Trend rule**: show the last N values and highlight directionality; sepsis/ICU guidance highlights that multiple scoring systems exist and differ in sensitivity/specificity, so the tool must label which system is being used. citeturn21view0

### Rule set for major hemorrhage laboratory support

This workflow prioritizes time, coordination, and triggers—consistent with guidance emphasizing protocol training and rapid response. citeturn22view0turn7view1turn19view0

1. **Activation**: “major hemorrhage” case label forces the tool into a short, checklist-driven mode (no deep differential diagnosis).
2. **Minimum lab set**: coagulation screen + fibrinogen + CBC (platelets) at baseline and repeat after defined transfusion/clinical intervals (local protocol), mirroring major hemorrhage teaching materials. citeturn22view0turn37view1
3. **Trigger thresholds (configurable; examples must be labeled as local defaults)**:
   - fibrinogen replacement when <1.5 g/L (or higher threshold in obstetric hemorrhage), citeturn22view0turn37view1
   - platelet triggers in the setting of major hemorrhage as per local protocol teaching (example thresholds are commonly embedded in MHP documents). citeturn22view0
4. **Communication discipline**: every alert requires documentation of “who was called,” “time,” and “message content,” reflecting repeated guideline emphasis that communication delays can cause harm. citeturn22view0turn7view1

### Daily operating procedures for automation

A compact daily tool needs predictable operating rhythms.

- **Start-of-day**: verify local reference intervals, critical thresholds, and current protocol versions are the ones presented to users (because clinical and analytical decisions depend on local ranges and reagent/platform differences). citeturn13view0turn25view1turn36view0
- **During shift**: every new case auto-generates a structured “minimum dataset checklist” (External data completeness) before allowing a final consult output. This addresses recurrent failures such as missing anticoagulant history in LA testing and missing specimen metadata in suspected contamination. citeturn28view0turn25view2
- **End-of-day**: auto-summary of (a) rejected specimens and reasons, (b) critical calls and response times, (c) cases where anticoagulant interference blocked specialized testing. These align to ISO 15189 expectations for measurable quality indicators across pre-/post-exam phases. citeturn29view0turn29view1

## Data dictionary with external data fields and internal fields

Reference intervals are **method- and site-specific** and must be treated as configurable. The ranges below are **illustrative adult ranges** from hospital laboratory reference documents and test directories, used here to specify required units, data types, and validation logic. citeturn36view0turn37view0turn37view1turn38view0

### External data fields

| External data field (manual entry now) | Data type |                Units | Typical adult reference / target | Validation rules and quality checks                                                                                                   |
| -------------------------------------- | --------: | -------------------: | -------------------------------: | ------------------------------------------------------------------------------------------------------------------------------------- |
| Patient identifier                     |    string |                  n/a |                              n/a | Required; non-empty; format per institution                                                                                           |
| Encounter/episode identifier           |    string |                  n/a |                              n/a | Required for acute workflows (major hemorrhage, ICU)                                                                                  |
| Age                                    |   integer |                years |                              n/a | 0–120; affects reference intervals in pediatrics/geriatrics                                                                           |
| Sex at birth                           |      enum |                  n/a |                              n/a | Required for some reference-interval logic                                                                                            |
| Pregnancy status                       |      enum |                  n/a |                              n/a | Required if obstetric hemorrhage/DIC pathway used                                                                                     |
| Indication / scenario                  |      enum |                  n/a |                              n/a | Required; must be one of: abnormal screen, anticoagulant question, major hemorrhage, suspected DIC, LA/thrombophilia, other           |
| Anticoagulant exposure                 |      enum |                  n/a |                              n/a | Required; values include: none/unknown, UFH, LMWH, VKA, DOAC (specify drug)                                                           |
| Last anticoagulant dose time           |  datetime |                  n/a |                              n/a | If anticoagulant ≠ none/unknown, require timestamp (or explicitly “unknown”)                                                          |
| Specimen type                          |      enum |                  n/a |            citrate plasma (coag) | Must be citrate for clot-based coag tests; block if wrong tube type citeturn25view2turn13view1                                    |
| Citrate concentration                  |      enum |        % or molarity |           3.2% (0.109 M) typical | Required for interpretation policies; warn if nonstandard citeturn25view2turn10search12                                           |
| Tube fill adequacy                     |     float |             % filled |                  >90% often used | If < local minimum → “high risk of erroneous results” + default recollection citeturn25view2turn13view1                           |
| Hematocrit                             |     float |             L/L or % |                              n/a | If >0.55 (55%) → “citrate adjustment required” gate citeturn13view1turn25view2turn23search0                                      |
| Collection source                      |      enum |                  n/a |           venipuncture preferred | If indwelling line/VAD, require flush/discard documentation citeturn25view2turn13view1                                            |
| Time of draw                           |  datetime |                  n/a |                              n/a | Required; must not be in future                                                                                                       |
| Time received / processed              |  datetime |                  n/a |                              n/a | If exceeds local stability window → flag reduced reliability citeturn25view2turn13view1                                           |
| Hemolysis / lipemia flag               |      enum |                  n/a |            “none / mild / gross” | If gross and local policy rejects, force recollection/hold citeturn37view1turn15view0                                             |
| PT                                     |     float |              seconds |            ~9.5–13.0 s (example) | Must be >0; hard plausibility cap (e.g., <200); compute PT ratio vs normal range citeturn36view0turn11view1                       |
| INR                                    |     float |                ratio |               ~0.8–1.2 (example) | Must be >0; plausibility cap; mark if anticoagulant is VKA for interpretive context citeturn36view0turn11view1                    |
| aPTT                                   |     float |              seconds |               ~25–37 s (example) | Must be >0; plausibility cap; compute aPTT ratio vs normal range citeturn36view0turn25view0                                       |
| Thrombin time                          |     float |              seconds |               ~14–19 s (example) | If prolonged and dabigatran/UFH possible → block LA testing and prompt anticoagulant check citeturn37view0turn28view0turn27view0 |
| Fibrinogen (Clauss)                    |     float |                  g/L |           ~1.5–4.5 g/L (example) | If < local critical threshold (e.g., <1.5) → critical call trigger citeturn37view1turn22view0                                     |
| D-dimer                                |     float | mg/L FEU or µg/L FEU |      example cutoff 500 µg/L FEU | **Unit must be explicitly captured** (FEU vs DDU; scale) to prevent unsafe thresholds citeturn36view0turn38view0                  |
| Platelet count                         |     float |              ×10^9/L |           typical adult ~150–400 | Required for DIC and major hemorrhage triggers; plausibility (0–2000) citeturn21view0turn22view0                                  |
| Anti-Xa activity                       |     float |         U/mL (IU/mL) |       UFH target often 0.30–0.70 | If monitoring UFH, compare against locally defined target; include assay calibration context citeturn26view0turn5search4          |
| Mixing study: patient baseline         |     float |              seconds |                              n/a | Must link to same reagent/instrument as mix results                                                                                   |
| Mixing study: 1:1 immediate            |     float |              seconds |                              n/a | Require immediate + incubated if inhibitor evaluation pathway chosen citeturn25view1turn5search18                                 |
| Mixing study: 1:1 incubated            |     float |              seconds |                              n/a | Incubation time and temperature field required for inhibitor logic citeturn25view1turn25view0                                     |

### Internal fields and properties

| Internal field/property           |       Data type |  Units |                                         “Normal” / target | Validation rules and notes                                                                                                       |
| --------------------------------- | --------------: | -----: | --------------------------------------------------------: | -------------------------------------------------------------------------------------------------------------------------------- |
| Case ID                           |          string |    n/a |                                                    unique | Auto-generated; immutable                                                                                                        |
| Case status                       |            enum |    n/a |                       open / pending / escalated / closed | Enforce allowed transitions; closure requires documented output                                                                  |
| Urgency level                     |            enum |    n/a |                               routine / urgent / emergent | Derived from scenario + critical thresholds; user override requires rationale                                                    |
| PT ratio                          |           float |  ratio |                                                  ~0.9–1.1 | Computed using local reference interval midpoint/mean; used for rule thresholds citeturn11view1turn36view0                   |
| aPTT ratio                        |           float |  ratio |                                                  ~0.9–1.1 | Computed; used for UFH monitoring logic (where implemented) citeturn26view0turn11view1                                       |
| D-dimer unit normalization flag   |         boolean |    n/a |                                                     false | True if FEU/DDU mismatch risk detected; forces user acknowledgment citeturn38view0                                            |
| Mixing: percent correction        |           float |      % |                                           method-specific | Compute and compare to locally defined cutoffs; must store method label citeturn25view0turn25view1                           |
| Mixing: Rosner index (optional)   |           float |  index |                                   <12 suggests correction | Computed if user selects Rosner method; gray-zone handling required citeturn5search18                                         |
| Inhibitor suspicion flag          |            enum |    n/a |                                  none / possible / likely | Uses mixing pattern + incubation pattern + anticoagulant checks citeturn25view1turn27view0                                   |
| DOAC interference suspected       |         boolean |    n/a |                                                     false | True if DOAC exposure known/likely or pattern matches; blocks inappropriate tests citeturn27view0turn28view0                 |
| LA testing allowed                |         boolean |    n/a |                                                true/false | False if DOAC exposure or prolonged TT suggests dabigatran/UFH unless neutralized citeturn28view0turn27view0                 |
| DIC eligibility confirmed         |         boolean |    n/a |                                                     false | Must be true before scoring; requires risk-factor confirmation citeturn21view0                                                |
| ISTH-style DIC score              |         integer | points |                                                       0–8 | Computed from required labs; store component breakdown citeturn21view0                                                        |
| Critical alert generated          |         boolean |    n/a |                                                     false | True when any critical threshold rule fires                                                                                      |
| Escalation level                  |            enum |    n/a | none / call ward / call hematology / activate MHP support | Must be consistent with scenario and thresholds; override logged                                                                 |
| Communication log entry           | structured text |    n/a |                                                       n/a | Required for any critical alert; must include timestamp + recipient + summary message citeturn22view0turn29view0             |
| Standardized interpretive comment |            text |    n/a |                                                       n/a | Output template chosen based on scenario; must include caveats for anticoagulants/specimen issues citeturn27view0turn13view0 |
| Audit trail                       | append-only log |    n/a |                                                       n/a | Records all edits, overrides, and escalations (governance requirement) citeturn29view0turn2search3                           |

## Risk, safety, regulatory, data governance, and adoption business case

### Clinical safety risks and mitigations

Key hazards are predictable and should be treated as design-driving requirements rather than afterthoughts:

- **False reassurance from invalid specimens** (underfilled citrate, heparin contamination): mitigated by hard “specimen integrity gate” rules and default recollection pathways. citeturn25view2turn13view0
- **Misinterpretation under anticoagulant interference** (DOACs causing pseudo-inhibitor patterns, misleading factor activity): mitigated by mandatory anticoagulant documentation and automatic blocking/warnings for incompatible testing pathways. citeturn27view0turn28view0
- **Missed time-dependent inhibitors** (e.g., FVIII inhibitors): mitigated by requiring incubated mixing logic and explicitly stating that immediate correction cannot exclude inhibitors. citeturn25view1turn25view0
- **Unsafe D-dimer thresholds due to unit confusion**: CAP explicitly notes FEU vs DDU conversion (1 FEU = 2 DDU) and warns that incorrect reporting/threshold use can lead to erroneous exclusion of VTE. Mitigation = explicit unit capture + threshold-lock to unit. citeturn38view0turn34search0
- **Protocol drift in major hemorrhage**: mitigated by forcing protocol version visibility and structured call logs; major hemorrhage materials emphasize training/drills and clear lab–clinical communication. citeturn22view0turn7view1

These mitigations map naturally onto laboratory quality frameworks that require monitoring pre-/post-exam indicators (e.g., unacceptable samples, corrected reports, turnaround-time achievement). citeturn29view0turn29view1

### Regulatory considerations

If the tool **processes/analyzes patient-specific data** and **provides decision-support that may influence clinical management**, it may qualify as medical device software under MDR/IVDR guidance. MDCG software guidance emphasizes that qualification depends on intended purpose and whether the software processes/creates/modifies medical information for a medical purpose (beyond simple storage/search). citeturn30view0turn35view0

Risk management expectations are especially strong for software used in patient care environments; ISO 14971 is explicitly positioned as the process standard for medical device risk management, including software and IVD contexts. citeturn2search3turn2search7

### Data governance and privacy

Coagulation consult tools inevitably handle **data concerning health**, which is a special category under GDPR Article 9—processing is generally prohibited unless a specific condition applies (e.g., healthcare provision/management with safeguards). citeturn31view1

In practice, the governance posture should assume:

- **data minimization**: store only what is needed for the consult/audit trail;
- **purpose limitation**: separate routine QA metrics from identifiable patient data;
- **access control**: role-based access aligned to lab authorization;
- **auditability**: immutable logs for overrides and critical calls (also aligns with ISO 15189 quality indicator governance). citeturn29view0turn29view1

For Dutch healthcare environments, the information security standard ecosystem commonly references **NEN 7510-1:2024** as a healthcare-specific information security management framework and its transition timelines. citeturn32view0turn32view1turn3search6  
(If operating outside the Netherlands, the same logic maps to ISO/IEC 27001-based health-sector adaptations.)

### Adoption, ROI drivers, staffing impact, training needs, and KPIs

**ROI drivers** should be framed around measurable reductions in waste and risk:

1. **Fewer recollections/rejected specimens** by standardizing citrate integrity rules (fill, clots, high hematocrit adjustment, line contamination). This directly reduces repeat phlebotomy, delays, and staff rework. citeturn25view2turn13view0turn15view0
2. **Reduced unnecessary “special coag” cascades** by enforcing anticoagulant-aware gating (especially DOAC interference) and standardized pathways. citeturn27view0turn28view0turn11view1
3. **Faster and more consistent escalation** for low fibrinogen/major hemorrhage/DIC patterns, which are high cost clinically and operationally when delayed. citeturn37view1turn22view0turn19view0turn21view0
4. **Reduced corrected reports and interpretive variability** by enforcing single-source-of-truth reference ranges and standardized comment templates—consistent with harmonization goals and ISO 15189 quality indicator expectations. citeturn11view1turn29view0

**Staffing impact** is typically a shift rather than a reduction: less expert time spent on repetitive “triage reasoning” and more time available for true complex consults, protocol development, and clinician education. DOAC-related guidance explicitly notes that laboratories should communicate assay limitations and may use informatics/algorithmic approaches to guide ordering and interpretation—work that otherwise falls on individual experts ad hoc. citeturn27view0turn13view0

**Training needs** should be light but competency-based:

- onboarding for specimen integrity rules and escalation paths,
- scenario drills for major hemorrhage workflow,
- periodic competency assessment similar in spirit to ISO 15189 expectations for competence management and quality indicators. citeturn29view0turn22view0

**KPIs (success measures)** should map to ISO 15189-style quality indicators and coagulation-specific risk points: unacceptable citrate specimens per 1,000 coag samples; % abnormal screens routed through standardized pathway; median time from critical fibrinogen to documented call; number of corrected coagulation reports; and proportion of D-dimer results with explicit unit labeling (FEU/DDU) and correct threshold association. citeturn29view0turn38view0turn37view1

### Where charts and diagrams help most

A compact daily tool benefits from a few high-yield visuals embedded in routine quality review:

- **Pareto chart** of specimen rejection reasons (underfill, clot, hemolysis, wrong tube, line contamination suspicion) to target training. citeturn13view0turn15view0
- **Run charts/time-series** of critical-call turnaround (e.g., fibrinogen <1.5 g/L to call) to validate major hemorrhage readiness. citeturn37view1turn22view0
- **Decision-tree diagrams** for “isolated prolonged aPTT” showing TT → mixing immediate/incubated → inhibitor vs deficiency branches, reflecting WFH guidance on time-dependent inhibitors. citeturn25view1turn25view0
- **Unit-consistency dashboard** for D-dimer (FEU vs DDU) because CAP documents persistent reporting variability and patient safety risk from threshold misuse. citeturn38view0
