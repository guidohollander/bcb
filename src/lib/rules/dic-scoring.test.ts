// CHG-0009: Tests for DIC scoring rules
import { describe, expect, it } from 'vitest';
import { calculateDicScore } from './dic-scoring';

describe('calculateDicScore', () => {
  const baseInput = {
    eligibilityConfirmed: true,
    plateletCount: 80,
    ptProlongationSeconds: 5,
    fibrinMarkers: 'moderate' as const,
    fibrinogen: 1.5,
  };

  it('returns ineligible when eligibility not confirmed', () => {
    const result = calculateDicScore({ ...baseInput, eligibilityConfirmed: false });

    expect(result.eligible).toBe(false);
    expect(result.interpretation).toContain('not performed');
  });

  it('scores components correctly', () => {
    const result = calculateDicScore(baseInput);

    expect(result.components.platelets).toBe(1);
    expect(result.components.pt).toBe(1);
    expect(result.components.fibrinMarkers).toBe(2);
    expect(result.components.fibrinogen).toBe(0);
    expect(result.total).toBe(4);
  });

  it('interprets overt DIC when score >=5', () => {
    const result = calculateDicScore({
      eligibilityConfirmed: true,
      plateletCount: 40,
      ptProlongationSeconds: 7,
      fibrinMarkers: 'strong',
      fibrinogen: 0.8,
    });

    expect(result.total).toBeGreaterThanOrEqual(5);
    expect(result.interpretation).toContain('Overt DIC likely');
  });
});
