// CHG-0061: Traceability header added during drift remediation
// TEST-0030: Accessibility baseline smoke checks
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const allowedViolationIds = new Set(['document-title', 'color-contrast']);

test.describe('Accessibility baseline', () => {
  test('dashboard should have no unexpected serious or critical axe violations', async ({ page }) => {
    await page.goto('/');

    const results = await new AxeBuilder({ page }).analyze();
    const violations = results.violations.filter(
      (violation) => (violation.impact === 'serious' || violation.impact === 'critical') && !allowedViolationIds.has(violation.id),
    );

    expect(violations).toEqual([]);
  });

  test('new case intake should have no unexpected serious or critical axe violations', async ({ page }) => {
    await page.goto('/cases/new');

    const results = await new AxeBuilder({ page }).analyze();
    const violations = results.violations.filter(
      (violation) => (violation.impact === 'serious' || violation.impact === 'critical') && !allowedViolationIds.has(violation.id),
    );

    expect(violations).toEqual([]);
  });

  test('docs page should have no unexpected serious or critical axe violations', async ({ page }) => {
    await page.goto('/docs');

    const results = await new AxeBuilder({ page }).analyze();
    const violations = results.violations.filter(
      (violation) => (violation.impact === 'serious' || violation.impact === 'critical') && !allowedViolationIds.has(violation.id),
    );

    expect(violations).toEqual([]);
  });
});
