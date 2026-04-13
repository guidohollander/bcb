import type { SimulatedCasePayload } from './types';
import { pick, randFloat, randInt, genPatientId, genEncounterId, PROVIDERS, baseSpecimen, REF } from './shared-helpers';

type AcType = 'DOAC_APIXABAN' | 'DOAC_RIVAROXABAN' | 'DOAC_DABIGATRAN' | 'UFH' | 'LMWH' | 'WARFARIN';

const AC_TYPES: { type: AcType; w: number }[] = [
  { type: 'DOAC_APIXABAN', w: 35 },
  { type: 'DOAC_RIVAROXABAN', w: 20 },
  { type: 'DOAC_DABIGATRAN', w: 10 },
  { type: 'UFH', w: 10 },
  { type: 'LMWH', w: 10 },
  { type: 'WARFARIN', w: 15 },
];

const AC_COMMENTS: Record<string, string[]> = {
  DOAC_APIXABAN: [
    'Perioperative apixaban management — planned laparoscopic procedure in 48 h.',
    'Apixaban-induced prolongation of aPTT — thrombophilia testing deferred.',
    'Bleeding on apixaban for atrial fibrillation — assess coagulation status.',
  ],
  DOAC_RIVAROXABAN: [
    'Perioperative rivaroxaban management — INR elevated for indication.',
    'Rivaroxaban accumulation in acute kidney injury — anti-Xa requested.',
    'DOAC interference with lupus anticoagulant testing — drug-specific level needed.',
  ],
  DOAC_DABIGATRAN: [
    'Dabigatran effect on routine screening — TT markedly prolonged.',
    'Pre-procedural dabigatran assessment — last dose within 12 h.',
    'Suspected dabigatran-associated gastrointestinal bleeding.',
  ],
  UFH: [
    'Therapeutic unfractionated heparin monitoring — target aPTT 60–80 s.',
    'Heparin resistance suspected — anti-antithrombin III levels requested.',
    'Intravenous heparin infusion for acute coronary syndrome.',
  ],
  LMWH: [
    'Weight-based enoxaparin prophylaxis — anti-Xa level monitoring.',
    'Therapeutic dalteparin for VTE treatment — peak anti-Xa requested.',
    'LMWH bioaccumulation stage 3 CKD — dose reduction needed.',
  ],
  WARFARIN: [
    'Warfarin reversal assessment — PCC administered 2 h ago.',
    'Sub-therapeutic INR on warfarin — drug interaction suspected.',
    'Perioperative warfarin management — bridge with LMWH discussed.',
  ],
};

export function generateAnticoagulantQuestion(): SimulatedCasePayload {
  const acEntry = pick(AC_TYPES);
  const acType = acEntry.type;
  const patientId = genPatientId('ANTICOAGULANT_QUESTION');

  const hoursSinceDose = randFloat(1, 36);
  const lastDoseAt = new Date(Date.now() - hoursSinceDose * 3600000);

  let ptVal = randFloat(1.0, 1.2);
  let apttVal = randFloat(28, 36);
  let antiXa: Record<string, unknown> | null = null;

  switch (acType) {
    case 'DOAC_APIXABAN':
      ptVal = randFloat(1.05, 1.35);
      apttVal = randFloat(30, 42);
      antiXa = { value: randInt(30, 180), unit: 'ng/mL' };
      break;
    case 'DOAC_RIVAROXABAN':
      ptVal = randFloat(1.15, 1.6);
      apttVal = randFloat(28, 40);
      antiXa = { value: randInt(40, 220), unit: 'ng/mL' };
      break;
    case 'DOAC_DABIGATRAN':
      ptVal = randFloat(1.0, 1.25);
      apttVal = randFloat(34, 48);
      break;
    case 'UFH':
      ptVal = randFloat(1.0, 1.2);
      apttVal = randFloat(55, 90);
      antiXa = { value: randFloat(0.3, 0.7, 2), unit: 'IU/mL' };
      break;
    case 'LMWH':
      ptVal = randFloat(1.0, 1.15);
      apttVal = randFloat(26, 34);
      antiXa = { value: randFloat(0.4, 1.2, 2), unit: 'IU/mL' };
      break;
    case 'WARFARIN':
      ptVal = randFloat(2.2, 4.5, 1);
      apttVal = randFloat(34, 52);
      break;
  }

  const isDoac = acType.startsWith('DOAC_');
  const allowTesting = !isDoac || hoursSinceDose > 48;

  return {
    status: 'OPEN',
    urgency: randFloat(0, 1) < 0.25 ? 'STAT' : (randFloat(0, 1) < 0.6 ? 'PRIORITY' : 'ROUTINE'),
    scenario: 'ANTICOAGULANT_QUESTION',
    externalData: {
      patientId,
      mrn: `MRN-${randInt(10000, 99999)}`,
      encounterId: genEncounterId('ANTICOAGULANT_QUESTION'),
      orderingProvider: pick(PROVIDERS),
      anticoagulant: {
        type: acType,
        lastDoseAt,
        source: pick(['GP Medication Review', 'Emergency Drug History', 'Pharmacy Reconciliation']),
        comments: pick(AC_COMMENTS[acType]),
        verifiedBy: pick(['Prescribing team', 'Pharmacy review']),
      },
      specimen: baseSpecimen(),
      assays: {
        ptInr: { value: ptVal, unit: 'ratio', reference: REF.PT },
        aptt: { value: apttVal, unit: 'seconds', reference: REF.APTT },
        fibrinogen: { value: randFloat(2.2, 4.0), unit: 'g/L', reference: REF.FIB },
        ...(antiXa ? { antiXa } : {}),
      },
      clinicalContext: {
        indication: pick([
          'Perioperative DOAC/VKA management before planned surgery',
          'Evaluate anticoagulant effect with potential drug interference',
          'Anticoagulant level monitoring — renal impairment concern',
        ]),
        notes: pick(AC_COMMENTS[acType]),
        thromboticRisk: randFloat(0, 1) < 0.35,
        location: pick(['Cardiology Unit', 'Haematology Clinic', 'General Medicine Ward', 'Emergency Department']),
      },
      source: 'Simulator',
      sourceType: 'Automated',
      ingestionChannel: 'simulated-lis-feed',
      synthetic: true,
    },
    internalComputed: {
      anticoagulantImpact: {
        isTestingBlocked: !allowTesting,
        details: !allowTesting
          ? ['Drug interference suspected — interpretation unreliable']
          : ['Anticoagulant effect within acceptable testing range'],
      },
      flags: ['SYNTHETIC', 'ANTICOAGULANT_INTERFERENCE'],
    },
    workflows: {
      anticoagulant: {
        exposureType: acType,
        allowTesting,
        rationale: allowTesting
          ? `Time since last dose (${hoursSinceDose.toFixed(0)}h) exceeds interference window.`
          : `Active ${acType.replace(/_/g, ' ')} detected; testing may be unreliable.`,
        requiredActions: allowTesting ? [] : ['Consider DOAC-Stop or defer testing'],
      },
      specimenIntegrity: { decision: 'ACCEPT', reasons: ['SPECIMEN_ACCEPTABLE'], recommendations: [] },
    },
    standardizedOutputs: { comments: ['Automated anticoagulant query. Assay compatibility flags generated.'] },
  };
}
