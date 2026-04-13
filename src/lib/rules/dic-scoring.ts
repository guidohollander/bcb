// CHG-0009: DIC scoring workflow rules
import { z } from 'zod';

export const dicInputSchema = z.object({
  eligibilityConfirmed: z.boolean(),
  plateletCount: z.number(),
  ptProlongationSeconds: z.number(),
  fibrinMarkers: z.enum(['normal', 'moderate', 'strong']),
  fibrinogen: z.number(),
});

export type DicInputs = z.infer<typeof dicInputSchema>;

export type DicComponentScore = {
  platelets: number;
  pt: number;
  fibrinMarkers: number;
  fibrinogen: number;
};

export interface DicScoreResult {
  eligible: boolean;
  total: number;
  components: DicComponentScore;
  interpretation: string;
}

const scorePlatelets = (plateletCount: number) => {
  if (plateletCount >= 100) return 0;
  if (plateletCount >= 50) return 1;
  return 2;
};

const scorePt = (prolongation: number) => {
  if (prolongation < 3) return 0;
  if (prolongation <= 6) return 1;
  return 2;
};

const scoreFibrinMarkers = (level: DicInputs['fibrinMarkers']) => {
  if (level === 'normal') return 0;
  if (level === 'moderate') return 2;
  return 3;
};

const scoreFibrinogen = (fibrinogen: number) => {
  if (fibrinogen > 1) return 0;
  return 1;
};

const interpretTotal = (total: number): string => {
  if (total >= 5) return 'Overt DIC likely; initiate treatment pathway';
  if (total >= 3) return 'DIC possible; repeat testing and monitor trends';
  return 'DIC unlikely; reassess clinical context';
};

export const calculateDicScore = (inputs: DicInputs): DicScoreResult => {
  if (!inputs.eligibilityConfirmed) {
    return {
      eligible: false,
      total: 0,
      components: { platelets: 0, pt: 0, fibrinMarkers: 0, fibrinogen: 0 },
      interpretation: 'DIC scoring not performed; confirm eligibility criteria',
    };
  }

  const components: DicComponentScore = {
    platelets: scorePlatelets(inputs.plateletCount),
    pt: scorePt(inputs.ptProlongationSeconds),
    fibrinMarkers: scoreFibrinMarkers(inputs.fibrinMarkers),
    fibrinogen: scoreFibrinogen(inputs.fibrinogen),
  };

  const total =
    components.platelets + components.pt + components.fibrinMarkers + components.fibrinogen;

  return {
    eligible: true,
    total,
    components,
    interpretation: interpretTotal(total),
  };
};
