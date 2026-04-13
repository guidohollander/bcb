import type { SimulatedCasePayload } from './types';
import { pick, randFloat, randInt, genPatientId, genEncounterId, weightedPick, PROVIDERS, baseSpecimen, REF } from './shared-helpers';

export function generateMajorHemorrhage(): SimulatedCasePayload {
  const severity = weightedPick<{ fbgMax: number; pltMax: number; ptMax: number; apttMax: number }>(
    [
      { fbgMax: 1.5, pltMax: 80, ptMax: 2.2, apttMax: 80 },
      { fbgMax: 1.0, pltMax: 50, ptMax: 3.5, apttMax: 120 },
    ],
    [55, 45],
  );

  const fbg = randFloat(0.5, severity.fbgMax);
  const plt = randInt(20, severity.pltMax);
  const ptVal = randFloat(1.5, severity.ptMax);
  const apttVal = randFloat(50, severity.apttMax);

  const acType = pick(['NONE', 'NONE', 'NONE', 'DOAC_APIXABAN', 'WARFARIN'] as const);
  const lastDoseAt = acType !== 'NONE'
    ? new Date(Date.now() - randInt(2, 24) * 3600000)
    : undefined;

  return {
    status: 'ESCALATED',
    urgency: 'STAT',
    scenario: 'MAJOR_HEMORRHAGE',
    externalData: {
      patientId: genPatientId('MAJOR_HEMORRHAGE'),
      mrn: `MRN-HEM-${randInt(10000, 99999)}`,
      encounterId: genEncounterId('MAJOR_HEMORRHAGE'),
      orderingProvider: pick(PROVIDERS),
      anticoagulant: acType === 'NONE'
        ? { type: 'NONE' }
        : {
            type: acType as string,
            lastDoseAt,
            source: 'Emergency drug history',
            comments: `Patient on ${acType.replace(/_/g, ' ').toLowerCase()} — reversal protocol initiated.`,
            verifiedBy: 'Emergency physician',
          },
      specimen: baseSpecimen({
        lineDraw: randFloat(0, 1) < 0.2,
        hemolysis: randFloat(0, 1) < 0.15,
        transportMinutes: randInt(5, 15),
      }),
      assays: {
        ptInr: { value: ptVal, unit: 'ratio', reference: REF.PT },
        aptt: { value: apttVal, unit: 'seconds', reference: REF.APTT },
        fibrinogen: { value: fbg, unit: 'g/L', reference: REF.FIB },
        plateletCount: { value: plt, unit: 'x10^9/L', reference: REF.PLT },
        dDimer: { value: randFloat(2.0, 8.0, 1), unit: 'DDU', reference: REF.DD },
      },
      clinicalContext: {
        indication: pick([
          'Major haemorrhage activation — suspected GI bleeding with haemodynamic instability',
          'MTP activated — postpartum haemorrhage with uterine atony',
          'Uncontrolled bleeding in major trauma — pelvic fracture with suspected retroperitoneal haemorrhage',
          'Post-cardiac surgery haemorrhage — excessive mediastinal chest tube drainage',
          'Major intraoperative bleeding — vascular surgery revision',
        ]),
        notes: pick([
          'MTP activated. First cycle: 4 RBC, 4 FFP, 1 platelets, 2 cryo. Fibrinogen critically low.',
          'Active bleeding with escalating haemodynamic support. Tranexamic acid 1 g IV administered.',
          'Coagulopathy evolving during massive blood loss. Repeat labs q30 min.',
        ]),
        bleedingSymptoms: true,
        dicRiskFactors: severity.fbgMax <= 1.0,
        location: pick(['Resus Bay 2', 'OT 3', 'ICU Bed 1', 'Trauma Bay']),
      },
      source: 'Simulator',
      sourceType: 'Automated',
      ingestionChannel: 'simulated-lis-feed',
      synthetic: true,
    },
    internalComputed: {
      flags: ['SYNTHETIC', 'MAJOR_HEMORRHAGE'],
    },
    workflows: {
      hemorrhage: {
        activatedAt: new Date(),
        triggers: [
          { name: 'Fibrinogen below threshold', threshold: 1.5, unit: 'g/L', exceeded: fbg < 1.5, timestamp: new Date() },
          { name: 'Platelets below threshold', threshold: 75, unit: 'x10^9/L', exceeded: plt < 75, timestamp: new Date() },
          { name: 'INR above target', threshold: 1.5, unit: 'ratio', exceeded: ptVal > 1.5, timestamp: new Date() },
        ],
        cadenceMinutes: 30,
        callLog: [
          {
            timestamp: new Date(),
            contact: 'MTP coordinator',
            details: 'Haematologist informed of critical results. Blood products dispatched.',
          },
        ],
      },
      specimenIntegrity: {
        decision: 'ACCEPT',
        reasons: ['CLINICAL_URGENCY_OVERRIDE'],
        recommendations: ['Results released under major haemorrhage protocol'],
      },
    },
    standardizedOutputs: {
      comments: ['MAJOR HAEMORRHAGE PROTOCOL ACTIVE — automated results dispatched.'],
    },
    alerts: [
      {
        type: 'MAJOR_HEMORRHAGE',
        message: `Major haemorrhage protocol active. Fibrinogen ${fbg.toFixed(1)} g/L, INR ${ptVal.toFixed(1)}, aPTT ${apttVal.toFixed(0)}s.`,
        createdAt: new Date(),
      },
    ],
  };
}
