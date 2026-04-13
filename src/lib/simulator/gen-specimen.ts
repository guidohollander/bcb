// CHG-0071: Specimen scenario generator

import type { SimulatedCasePayload } from './types';
import { pick, randFloat, randInt, genPatientId, genEncounterId, PROVIDERS, baseSpecimen, REF } from './shared-helpers';

type SpecimenIssue = 'HIGH_HCT' | 'UNDERFILL' | 'MILD_CLOT' | 'LINE_DRAW' | 'TRANSPORT_DELAY' | 'HAEMOLYSIS';


const ISSUE_NOTES: Record<SpecimenIssue, string> = {
  HIGH_HCT: 'Elevated haematocrit (58%) may cause falsely prolonged PT/aPTT due to excess citrate. Recollection with adjusted citrate volume recommended.',
  UNDERFILL: 'Underfilled citrate tube (67%). Excess anticoagulant may artefactually prolong clotting times. Recollection with proper fill advised.',
  MILD_CLOT: 'Minor clot fragments detected. Localised activation may affect coagulation results. Assess clinical impact before reporting.',
  LINE_DRAW: 'Sample drawn from indwelling line. Discard volume uncertain. Heparin contamination possible — interpret with caution.',
  TRANSPORT_DELAY: 'Specimen transport time exceeded 60 minutes. Cold storage not confirmed. Factor degradation possible.',
  HAEMOLYSIS: 'Moderate haemolysis noted. Haemoglobin may interfere with optical coagulation assays. Consider mechanical method for confirmation.',
};

const ISSUE_REASONS: Record<SpecimenIssue, string[]> = {
  HIGH_HCT: ['HIGH_HEMATOCRIT', 'Haematocrit >55% may affect citrate:plasma ratio'],
  UNDERFILL: ['UNDERFILL', 'Tube fill below 85% — excess citrate ratio'],
  MILD_CLOT: ['CLOT_DETECTED', 'Clot fragments present — activation risk'],
  LINE_DRAW: ['LINE_DRAW_RISK', 'Indwelling line source — discard volume uncertain'],
  TRANSPORT_DELAY: ['TRANSPORT_EXCEEDED', 'Specimen transport exceeds 30 min threshold'],
  HAEMOLYSIS: ['HAEMOLYSIS_DETECTED', 'Moderate haemolysis may interfere with optical detection'],
};

export function generateSpecimenCaution(): SimulatedCasePayload {
  const issue = pick(['HIGH_HCT', 'UNDERFILL', 'MILD_CLOT', 'LINE_DRAW', 'TRANSPORT_DELAY', 'HAEMOLYSIS'] as const);

  const specimen = baseSpecimen({
    fillPercentage: issue === 'UNDERFILL' ? randFloat(60, 85) : randFloat(90, 100),
    lineDraw: issue === 'LINE_DRAW',
    hemolysis: issue === 'HAEMOLYSIS',
    clotsObserved: issue === 'MILD_CLOT',
    highHematocritFlag: issue === 'HIGH_HCT',
    transportMinutes: issue === 'TRANSPORT_DELAY' ? randInt(45, 120) : randInt(10, 35),
  });

  const urgency = issue === 'HAEMOLYSIS' ? 'PRIORITY' : 'ROUTINE';

  return {
    status: 'OPEN',
    urgency,
    scenario: 'ABNORMAL_SCREENING',
    externalData: {
      patientId: genPatientId('SPECIMEN_CAUTION'),
      mrn: `MRN-${randInt(10000, 99999)}`,
      encounterId: genEncounterId('SPECIMEN_CAUTION'),
      orderingProvider: pick(PROVIDERS),
      anticoagulant: { type: 'NONE' },
      specimen,
      assays: {
        ptInr: { value: randFloat(0.9, 1.2), unit: 'ratio', reference: REF.PT },
        aptt: { value: randFloat(27, 38), unit: 'seconds', reference: REF.APTT },
        fibrinogen: { value: randFloat(2.2, 3.5), unit: 'g/L', reference: REF.FIB },
        dDimer: { value: randFloat(0.2, 0.8, 2), unit: 'FEU', reference: REF.DD },
      },
      clinicalContext: {
        indication: 'Specimen integrity flag raised — quality concern during pre-analytical review',
        notes: ISSUE_NOTES[issue],
        location: pick(['Emergency Department', 'General Medicine Ward', 'Outpatient Collection']),
      },
      source: 'Simulator',
      sourceType: 'Automated',
      ingestionChannel: 'simulated-lis-feed',
      synthetic: true,
    },
    internalComputed: {
      flags: ['SYNTHETIC', 'SPECIMEN_QUALITY_REVIEW'],
    },
    workflows: {
      specimenIntegrity: {
        decision: 'HOLD_REVIEW',
        reasons: ISSUE_REASONS[issue],
        recommendations: ['Assess pre-analytical impact', 'Consider recollection with proper technique'],
      },
    },
    standardizedOutputs: {
      comments: ['Pre-analytical quality concern flagged. Triage review required before further processing.'],
    },
  };
}
