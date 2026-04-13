// CHG-0061: Traceability header added during drift remediation
export type MixingStudyInput = {
  patientValue: number;
  mixValue: number;
  normalControl: number;
  incubatedPatientValue?: number;
  incubatedMixValue?: number;
  incubatedNormalControl?: number;
  useRosnerIndex?: boolean;
};

export type MixingStudyResult = {
  immediatePercentCorrection: number;
  incubatedPercentCorrection?: number;
  rosnerIndex?: number;
};

function percentCorrection(patientValue: number, mixValue: number, normalControl: number) {
  const denominator = patientValue - normalControl;
  if (denominator === 0) {
    return 0;
  }

  return Number((((patientValue - mixValue) / denominator) * 100).toFixed(1));
}

function rosnerIndex(patientValue: number, mixValue: number, normalControl: number) {
  if (patientValue === 0) {
    return 0;
  }

  return Number((((mixValue - normalControl) / patientValue) * 100).toFixed(1));
}

export function calculateMixingStudy(input: MixingStudyInput): MixingStudyResult {
  const result: MixingStudyResult = {
    immediatePercentCorrection: percentCorrection(input.patientValue, input.mixValue, input.normalControl),
  };

  if (
    input.incubatedPatientValue !== undefined &&
    input.incubatedMixValue !== undefined &&
    input.incubatedNormalControl !== undefined
  ) {
    result.incubatedPercentCorrection = percentCorrection(
      input.incubatedPatientValue,
      input.incubatedMixValue,
      input.incubatedNormalControl,
    );
  }

  if (input.useRosnerIndex) {
    result.rosnerIndex = rosnerIndex(input.patientValue, input.mixValue, input.normalControl);
  }

  return result;
}
