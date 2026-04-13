import type { SimulatedCasePayload } from './types';
import { pick, randFloat, randInt, genPatientId, genEncounterId, PROVIDERS, ED_LOCATIONS, baseSpecimen, REF } from './shared-helpers';

export function generateAbnormalScreening(): SimulatedCasePayload {
  const pattern = pick(['ISOLATED_APTT', 'ISOLATED_PT', 'BOTH_PROLONGED'] as const);
  const patientId = genPatientId('ABNORMAL_SCREENING');

  let ptVal = randFloat(0.9, 1.15);
  let apttVal = randFloat(26, 34);
  let indication = 'Pre-operative coagulation screen — abnormal results for surgical clearance';

  if (pattern === 'ISOLATED_APTT') {
    apttVal = randFloat(42, 75);
    indication = pick([
      'Unexpected isolated aPTT prolongation on routine pre-admission testing',
      'Referred for coagulation workup — isolated aPTT elevation',
      'Abnormal aPTT prior to renal biopsy',
    ]);
  } else if (pattern === 'ISOLATED_PT') {
    ptVal = randFloat(1.3, 1.8);
    indication = pick([
      'Abnormal PT/INR noted during elective surgery pre-assessment',
      'Pre-surgical bleeding risk assessment — PT elevation',
      'Referred from liver clinic for prolonged PT workup',
    ]);
  } else {
    ptVal = randFloat(1.4, 2.2);
    apttVal = randFloat(45, 90);
    indication = 'Abnormal PT and aPTT — urgent coagulation review required';
  }

  return {
    status: 'OPEN',
    urgency: randFloat(0, 1) < 0.6 ? 'PRIORITY' : 'ROUTINE',
    suggestedScenario: 'ABNORMAL_SCREENING',
    externalData: {
      patientId,
      mrn: `MRN-${randInt(10000, 99999)}`,
      encounterId: genEncounterId('ABNORMAL_SCREENING'),
      orderingProvider: pick(PROVIDERS),
      anticoagulant: { type: 'NONE' },
      specimen: baseSpecimen(),
      assays: {
        ptInr: { value: ptVal, unit: 'ratio', reference: REF.PT },
        aptt: { value: apttVal, unit: 'seconds', reference: REF.APTT },
        fibrinogen: { value: randFloat(1.8, 3.8), unit: 'g/L', reference: REF.FIB },
        dDimer: { value: randFloat(0.2, 1.5, 2), unit: 'FEU', reference: REF.DD },
      },
      clinicalContext: {
        indication,
        notes: pick([
          'No personal or family bleeding history. Proceed with mixing studies and factor assays.',
          'Previous coagulation screens reportedly normal. Rule out inhibitor or factor deficiency.',
          'Patient reports easy bruising. Lupus anticoagulant panel recommended if mixing corrects.',
          'Abnormal screen found on routine admission. No active bleeding symptoms.',
        ]),
        bleedingSymptoms: randFloat(0, 1) < 0.3,
        location: pick([...ED_LOCATIONS, 'Pre-operative Clinic', 'Haematology Outpatient']),
      },
    },
    internalComputed: {
      flags: ['SYNTHETIC', 'SCREENING_REVIEW'],
      mixingStudyRequired: pattern !== 'ISOLATED_PT',
    },
    workflows: {
      specimenIntegrity: { decision: 'ACCEPT', reasons: ['SPECIMEN_ACCEPTABLE'], recommendations: [] },
      screening: {
        pattern,
        reflexActions: pattern === 'BOTH_PROLONGED'
          ? ['Send factor levels', 'Lupus anticoagulant panel']
          : ['Perform immediate mixing study', 'Perform incubated mixing study'],
        ttPrompt: pattern === 'ISOLATED_APTT',
        antiXaPrompt: false,
        // TKT-0080: Enhanced screening fields
        confidenceLevel: pattern === 'BOTH_PROLONGED' ? 'MEDIUM' : 'HIGH',
        recommendedNextTest: pattern === 'ISOLATED_PT' ? 'MIXING_STUDY' : 'ANTICOAGULANT_ASSESSMENT',
        mixingTiming: pattern === 'ISOLATED_PT' ? 'LATER' : 'NOW',
        inhibitorSuspected: pattern === 'ISOLATED_APTT' && Math.random() < 0.3,
        clinicalInterpretation: `Abnormal coagulation screen: ${pattern.replace(/_/g, ' ').toLowerCase()}. Review and reflex testing recommended.`,
      },
    },
    standardizedOutputs: { comments: ['Automated screening abnormality detected. Awaiting laboratory review.'] },
  };
}
