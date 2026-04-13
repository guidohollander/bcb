import type { SimulatedCasePayload } from './types';
import { pick, randFloat, randInt, genPatientId, genEncounterId, weightedPick, PROVIDERS, baseSpecimen, REF } from './shared-helpers';

export function generateSuspectedDIC(): SimulatedCasePayload {
  const severity = weightedPick<Severity>(['NON_OVERT', 'OVERT_EARLY', 'OVERT_ESTABLISHED'], [25, 40, 35]);

  const pltComp = severity === 'OVERT_ESTABLISHED' ? 2 : severity === 'OVERT_EARLY' ? 2 : 1;
  const ptComp = severity === 'OVERT_ESTABLISHED' ? 2 : severity === 'OVERT_EARLY' ? 1 : 1;
  const fibrinMarkersComp = severity === 'OVERT_ESTABLISHED' ? 3 : 2;
  const fbgComp = severity === 'OVERT_ESTABLISHED' ? 1 : 0;
  const totalScore = pltComp + ptComp + fibrinMarkersComp + fbgComp;

  const urgency = severity === 'OVERT_ESTABLISHED' ? 'STAT' : 'PRIORITY';

  return {
    status: 'OPEN',
    urgency,
    scenario: 'SUSPECTED_DIC',
    externalData: {
      patientId: genPatientId('SUSPECTED_DIC'),
      mrn: `MRN-DIC-${randInt(10000, 99999)}`,
      encounterId: genEncounterId('SUSPECTED_DIC'),
      orderingProvider: pick(PROVIDERS),
      anticoagulant: { type: 'NONE' },
      specimen: baseSpecimen(),
      assays: buildDICAssays(severity),
      clinicalContext: {
        indication: pick([
          'Suspected sepsis-associated coagulopathy with declining platelets',
          'Oncology patient with suspected consumptive coagulopathy — rule out APML',
          'ICU patient with multiorgan dysfunction — ISTH DIC score requested',
        ]),
        notes: pick([
          'Serial monitoring required. Repeat coagulation panel and CBC in 12–24 hours.',
          'Platelet trend declining. Fibrinogen borderline low. Monitor overt DIC progression.',
          'ISTH score completed in clinical context suggestive of evolving consumptive coagulopathy.',
        ]),
        bleedingSymptoms: randFloat(0, 1) < 0.65,
        dicRiskFactors: true,
        location: pick(['ICU Bed 4', 'ICU Bed 7', 'ED Resus', 'Haematology-Oncology Unit']),
      },
      source: 'Simulator',
      sourceType: 'Automated',
      ingestionChannel: 'simulated-lis-feed',
      synthetic: true,
    },
    internalComputed: {
      dicScore: {
        plateletsComponent: pltComp,
        ptComponent: ptComp,
        fibrinMarkersComponent: fibrinMarkersComp,
        fibrinogenComponent: fbgComp,
        total: totalScore,
      },
      flags: ['SYNTHETIC', totalScore >= 5 ? 'OVERT_DIC' : 'NON_OVERT_DIC'],
    },
    workflows: {
      dic: {
        eligibilityConfirmed: true,
        score: {
          plateletsComponent: pltComp,
          ptComponent: ptComp,
          fibrinMarkersComponent: fibrinMarkersComp,
          fibrinogenComponent: fbgComp,
          total: totalScore,
        },
        interpretation: totalScore >= 5
          ? `Overt DIC likely (ISTH score ${totalScore}/8); initiate treatment pathway.`
          : `Non-overt DIC possible (ISTH score ${totalScore}/8); close monitoring advised.`,
      },
      specimenIntegrity: { decision: 'ACCEPT', reasons: ['SPECIMEN_ACCEPTABLE'], recommendations: [] },
    },
    standardizedOutputs: {
      comments: [
        `Automated DIC assessment: ISTH score ${totalScore}/8. Awaiting laboratory review.`,
      ],
    },
  };
}

type Severity = 'NON_OVERT' | 'OVERT_EARLY' | 'OVERT_ESTABLISHED';

function buildDICAssays(severity: Severity) {
  const platelets = severity === 'OVERT_ESTABLISHED'
    ? randInt(15, 50)
    : severity === 'OVERT_EARLY'
      ? randInt(40, 80)
      : randInt(80, 110);

  const ptValue = severity === 'OVERT_ESTABLISHED'
    ? randFloat(1.5, 2.8)
    : randFloat(1.2, 1.7);

  const apttValue = severity === 'OVERT_ESTABLISHED'
    ? randFloat(50, 110)
    : randFloat(38, 55);

  const fbgValue = severity === 'OVERT_ESTABLISHED'
    ? randFloat(0.4, 1.0)
    : randFloat(0.9, 1.8);

  const ddimerValue = severity === 'OVERT_ESTABLISHED'
    ? randFloat(4.0, 15.0, 1)
    : randFloat(1.0, 5.0, 1);

  return {
    ptInr: { value: ptValue, unit: 'ratio', reference: REF.PT },
    aptt: { value: apttValue, unit: 'seconds', reference: REF.APTT },
    fibrinogen: { value: fbgValue, unit: 'g/L', reference: REF.FIB },
    dDimer: { value: ddimerValue, unit: 'FEU', reference: REF.DD },
    plateletCount: { value: platelets, unit: 'x10^9/L', reference: REF.PLT },
    fibrinMarkers: { value: randFloat(2.0, 6.0), unit: 'arbitrary units' },
  };
}
