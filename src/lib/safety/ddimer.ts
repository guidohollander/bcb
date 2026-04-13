// CHG-0061: Traceability header added during drift remediation
export type DDimerUnit = 'FEU' | 'DDU';

export function detectDdimerMismatch(resultUnit: DDimerUnit, thresholdUnit: DDimerUnit) {
  return resultUnit !== thresholdUnit;
}

export function ddimerAcknowledgmentMessage(resultUnit: DDimerUnit, thresholdUnit: DDimerUnit) {
  if (!detectDdimerMismatch(resultUnit, thresholdUnit)) {
    return 'Units aligned';
  }

  return `D-dimer unit mismatch detected: result in ${resultUnit}, threshold in ${thresholdUnit}. User acknowledgment required.`;
}
