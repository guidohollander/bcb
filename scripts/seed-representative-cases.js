/* eslint-disable no-console */
const { PrismaClient } = require('@prisma/client');
const { ObjectId } = require('bson');

const prisma = new PrismaClient();

const createAuditEntry = (eventType, metadata = {}, createdAt = new Date()) => ({
  id: new ObjectId().toHexString(),
  eventType,
  createdAt,
  metadata,
});

const createCase = ({
  status,
  urgency,
  scenario,
  externalData,
  internalComputed,
  workflows,
  standardizedOutputs,
  alerts = [],
  auditTrail = [],
  archived = false,
}) => ({
  status,
  urgency,
  scenario,
  externalData,
  internalComputed,
  workflows,
  standardizedOutputs,
  alerts,
  auditTrail,
  archived,
});

const now = new Date();

const representativeCases = [
  createCase({
    status: 'IN_PROGRESS',
    urgency: 'PRIORITY',
    scenario: 'ABNORMAL_SCREENING',
    externalData: {
      patientId: 'PAT-SCREEN-001',
      mrn: 'MRN-SCREEN-001',
      encounterId: 'ENC-SCREEN-001',
      orderingProvider: 'Dr Screening',
      anticoagulant: { type: 'NONE', source: 'Medication reconciliation' },
      specimen: {
        collectionTime: new Date(now.getTime() - 90 * 60000),
        tubeType: 'citrate',
        fillPercentage: 96,
        lineDraw: false,
        hemolysis: false,
        clotsObserved: false,
        highHematocritFlag: false,
        transportMinutes: 25,
      },
      assays: {
        ptInr: { value: 1.1, unit: 'ratio' },
        aptt: { value: 48, unit: 'seconds' },
        fibrinogen: { value: 2.3, unit: 'g/L' },
        dDimer: { value: 0.6, unit: 'FEU' },
      },
      clinicalContext: {
        indication: 'Unexpected isolated aPTT prolongation',
        bleedingSymptoms: true,
        location: 'Emergency Department',
      },
    },
    internalComputed: {
      mixingStudyRequired: true,
      flags: ['SCREENING_REVIEW'],
    },
    workflows: {
      specimenIntegrity: {
        decision: 'ACCEPT',
        reasons: ['SPECIMEN_ACCEPTABLE'],
        recommendations: ['Proceed with screening assays'],
      },
      screening: {
        pattern: 'ISOLATED_APTT',
        reflexActions: ['Perform immediate mixing study', 'Perform incubated mixing study'],
        ttPrompt: true,
        antiXaPrompt: false,
        interpretation: 'Investigate factor deficiency versus inhibitor.',
      },
    },
    standardizedOutputs: {
      comments: ['Isolated aPTT prolongation requires immediate and incubated mixing studies.'],
      reportNote: 'Sample representative screening case for verification.',
    },
    auditTrail: [
      createAuditEntry('CASE_CREATED', { seeded: true }, new Date(now.getTime() - 80 * 60000)),
      createAuditEntry('WORKFLOW_COMPLETED', { workflowKey: 'specimenIntegrity' }, new Date(now.getTime() - 70 * 60000)),
      createAuditEntry('WORKFLOW_COMPLETED', { workflowKey: 'screening' }, new Date(now.getTime() - 60 * 60000)),
    ],
  }),
  createCase({
    status: 'ESCALATED',
    urgency: 'STAT',
    scenario: 'MAJOR_HEMORRHAGE',
    externalData: {
      patientId: 'PAT-HEM-001',
      mrn: 'MRN-HEM-001',
      encounterId: 'ENC-HEM-001',
      orderingProvider: 'Dr Hemorrhage',
      anticoagulant: { type: 'UNKNOWN', comments: 'Transfer patient, med list pending' },
      specimen: {
        collectionTime: new Date(now.getTime() - 45 * 60000),
        tubeType: 'citrate',
        fillPercentage: 92,
        lineDraw: true,
        hemolysis: true,
        clotsObserved: false,
        highHematocritFlag: false,
        transportMinutes: 15,
      },
      assays: {
        ptInr: { value: 1.8, unit: 'ratio' },
        aptt: { value: 96, unit: 'seconds' },
        fibrinogen: { value: 1.1, unit: 'g/L' },
        plateletCount: { value: 58, unit: 'x10^9/L' },
        dDimer: { value: 1.4, unit: 'DDU' },
      },
      clinicalContext: {
        indication: 'Major hemorrhage activation',
        bleedingSymptoms: true,
        dicRiskFactors: true,
        location: 'Operating Theatre',
      },
    },
    internalComputed: {
      flags: ['D_DIMER_UNIT_MISMATCH', 'MAJOR_HEMORRHAGE_ACTIVE'],
    },
    workflows: {
      specimenIntegrity: {
        decision: 'HOLD_REVIEW',
        reasons: ['HEMOLYSIS_PRESENT', 'LINE_DRAW_RISK'],
        recommendations: ['Assess hemolysis impact; recollect if required', 'Confirm discard volume; assess heparin contamination'],
      },
      hemorrhage: {
        activatedAt: new Date(now.getTime() - 35 * 60000),
        triggers: [
          {
            name: 'Fibrinogen below threshold',
            threshold: 1.5,
            unit: 'g/L',
            exceeded: true,
            timestamp: new Date(now.getTime() - 34 * 60000),
          },
          {
            name: 'Platelets below threshold',
            threshold: 75,
            unit: 'x10^9/L',
            exceeded: true,
            timestamp: new Date(now.getTime() - 34 * 60000),
          },
        ],
        cadenceMinutes: 35,
        callLog: [
          {
            timestamp: new Date(now.getTime() - 30 * 60000),
            contact: 'Massive transfusion lead',
            details: 'Escalated low fibrinogen and platelet count',
            outcome: 'Cryoprecipitate and platelets issued',
          },
        ],
      },
    },
    standardizedOutputs: {
      comments: ['Major hemorrhage support active. Repeat labs and component support advised.'],
      reportNote: 'Representative major hemorrhage verification case.',
    },
    alerts: [
      {
        type: 'MAJOR_HEMORRHAGE',
        message: 'Rapid support mode active with critical fibrinogen and platelet thresholds breached.',
        createdAt: new Date(now.getTime() - 32 * 60000),
      },
    ],
    auditTrail: [
      createAuditEntry('CASE_CREATED', { seeded: true }, new Date(now.getTime() - 40 * 60000)),
      createAuditEntry('WORKFLOW_COMPLETED', { workflowKey: 'hemorrhage' }, new Date(now.getTime() - 35 * 60000)),
      createAuditEntry(
        'OUTPUT_GENERATED',
        {
          workflow: 'major-hemorrhage',
          callLog: {
            timestamp: new Date(now.getTime() - 30 * 60000).toISOString(),
            contact: 'Massive transfusion lead',
            details: 'Escalated low fibrinogen and platelet count',
          },
          turnaroundMinutes: 10,
        },
        new Date(now.getTime() - 30 * 60000),
      ),
    ],
  }),
  createCase({
    status: 'OPEN',
    urgency: 'PRIORITY',
    scenario: 'SUSPECTED_DIC',
    externalData: {
      patientId: 'PAT-DIC-001',
      mrn: 'MRN-DIC-001',
      encounterId: 'ENC-DIC-001',
      orderingProvider: 'Dr DIC',
      anticoagulant: { type: 'NONE' },
      specimen: {
        collectionTime: new Date(now.getTime() - 120 * 60000),
        tubeType: 'citrate',
        fillPercentage: 98,
        lineDraw: false,
        hemolysis: false,
        clotsObserved: false,
        highHematocritFlag: false,
        transportMinutes: 20,
      },
      assays: {
        ptInr: { value: 1.7, unit: 'ratio' },
        aptt: { value: 44, unit: 'seconds' },
        fibrinogen: { value: 0.9, unit: 'g/L' },
        plateletCount: { value: 42, unit: 'x10^9/L' },
        fibrinMarkers: { value: 3.2, unit: 'arbitrary units' },
        dDimer: { value: 1.9, unit: 'FEU' },
      },
      clinicalContext: {
        indication: 'Sepsis-associated coagulopathy review',
        dicRiskFactors: true,
        location: 'ICU',
      },
    },
    internalComputed: {
      dicScore: {
        plateletsComponent: 2,
        ptComponent: 1,
        fibrinMarkersComponent: 3,
        fibrinogenComponent: 1,
        total: 7,
      },
      flags: ['OVERT_DIC_LIKELY'],
    },
    workflows: {
      dic: {
        eligibilityConfirmed: true,
        score: {
          plateletsComponent: 2,
          ptComponent: 1,
          fibrinMarkersComponent: 3,
          fibrinogenComponent: 1,
          total: 7,
        },
        interpretation: 'Overt DIC likely; initiate treatment pathway',
      },
    },
    standardizedOutputs: {
      comments: ['DIC score is consistent with overt DIC in the appropriate clinical context.'],
      reportNote: 'Representative DIC scoring verification case.',
    },
    auditTrail: [
      createAuditEntry('CASE_CREATED', { seeded: true }, new Date(now.getTime() - 110 * 60000)),
      createAuditEntry('WORKFLOW_COMPLETED', { workflowKey: 'dic' }, new Date(now.getTime() - 100 * 60000)),
    ],
  }),
  createCase({
    status: 'OPEN',
    urgency: 'ROUTINE',
    scenario: 'ANTICOAGULANT_QUESTION',
    externalData: {
      patientId: 'PAT-DOAC-001',
      mrn: 'MRN-DOAC-001',
      encounterId: 'ENC-DOAC-001',
      orderingProvider: 'Dr Anticoagulant',
      anticoagulant: {
        type: 'DOAC_APIXABAN',
        lastDoseAt: new Date(now.getTime() - 6 * 3600000),
        source: 'Medication history',
        comments: 'Apixaban last evening',
        verifiedBy: 'Pharmacy team',
      },
      specimen: {
        collectionTime: new Date(now.getTime() - 70 * 60000),
        tubeType: 'citrate',
        fillPercentage: 94,
        lineDraw: false,
        hemolysis: false,
        clotsObserved: false,
        highHematocritFlag: false,
        transportMinutes: 18,
      },
      assays: {
        ptInr: { value: 1.2, unit: 'ratio' },
        aptt: { value: 37, unit: 'seconds' },
        antiXa: { value: 45, unit: 'ng/mL' },
        dDimer: { value: 0.4, unit: 'FEU' },
      },
      clinicalContext: {
        indication: 'Evaluate anticoagulant interference before LA testing',
        thromboticRisk: true,
        location: 'Outpatient clinic',
      },
    },
    internalComputed: {
      anticoagulantImpact: {
        isTestingBlocked: true,
        details: ['DOAC present; LA pathway deferred'],
      },
      flags: ['DOAC_PRESENT'],
    },
    workflows: {
      anticoagulant: {
        exposureType: 'DOAC_APIXABAN',
        allowTesting: false,
        rationale: 'DOAC present; LA testing blocked pending drug clearance or removal.',
        requiredActions: ['Obtain drug-specific level or defer testing >48h'],
      },
    },
    standardizedOutputs: {
      comments: ['Active DOAC exposure blocks lupus anticoagulant interpretation.'],
      reportNote: 'Representative anticoagulant interference verification case.',
    },
    auditTrail: [
      createAuditEntry('CASE_CREATED', { seeded: true }, new Date(now.getTime() - 65 * 60000)),
      createAuditEntry('WORKFLOW_COMPLETED', { workflowKey: 'anticoagulant' }, new Date(now.getTime() - 55 * 60000)),
      createAuditEntry('OUTPUT_GENERATED', { templateId: 'anticoagulant-doac-block' }, new Date(now.getTime() - 50 * 60000)),
    ],
  }),
];

async function seed() {
  console.log('Seeding representative cases...');

  const existingCases = await prisma.case.findMany({
    where: {},
    select: { id: true, externalData: true },
  });

  const existingIds = existingCases
    .filter((item) => representativeCases.some((seedCase) => seedCase.externalData.patientId === item.externalData.patientId))
    .map((item) => item.id);

  if (existingIds.length > 0) {
    await prisma.case.deleteMany({
      where: {
        id: {
          in: existingIds,
        },
      },
    });
  }

  for (const item of representativeCases) {
    const created = await prisma.case.create({ data: item, select: { id: true, externalData: true } });
    console.log(`Created ${created.externalData.patientId} -> ${created.id}`);
  }

  console.log(`Seeded ${representativeCases.length} representative cases.`);
}

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect().catch(() => {});
  });
