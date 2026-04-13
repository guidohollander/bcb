// CHG-0010: Tests for major hemorrhage support rules
import { describe, expect, it } from 'vitest';
import { assessMajorHemorrhage } from './major-hemorrhage';

describe('assessMajorHemorrhage', () => {
  const baseMetrics = {
    fibrinogen: 2,
    platelets: 100,
    aptt: 60,
    pt: 15,
    lastLabMinutesAgo: 20,
  };

  it('returns no triggers when values within range', () => {
    const result = assessMajorHemorrhage(baseMetrics);

    expect(result.triggers).toHaveLength(0);
    expect(result.nextLabMinutes).toBeGreaterThanOrEqual(30);
  });

  it('flags low fibrinogen', () => {
    const result = assessMajorHemorrhage({ ...baseMetrics, fibrinogen: 1.2 });

    expect(result.triggers.some((trigger) => trigger.includes('Fibrinogen'))).toBe(true);
  });

  it('flags low platelets and prolonged PT/aPTT', () => {
    const result = assessMajorHemorrhage({
      fibrinogen: 1.8,
      platelets: 60,
      aptt: 100,
      pt: 25,
      lastLabMinutesAgo: 40,
    });

    expect(result.triggers).toHaveLength(3);
  });

  it('extends cadence when labs already overdue', () => {
    const result = assessMajorHemorrhage({ ...baseMetrics, lastLabMinutesAgo: 45 });

    expect(result.nextLabMinutes).toBeGreaterThan(45);
  });
});
