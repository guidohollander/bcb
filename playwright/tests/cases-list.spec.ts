// CHG-0061: Traceability header added during drift remediation
// TEST-0016: Cases list shell and filtering smoke test
import { expect, test } from '@playwright/test';

test.describe('Cases list', () => {
  test('should show list headings and filters', async ({ page }) => {
    await page.goto('/cases');

    await expect(page.getByRole('heading', { name: 'Cases' })).toBeVisible();
    await expect(page.locator('#case-query')).toBeVisible();
    await expect(page.locator('#case-status-filter')).toBeVisible();
    await expect(page.locator('#case-urgency-filter')).toBeVisible();
    await expect(page.locator('#case-scenario-filter')).toBeVisible();
    await expect(page.getByText(/Showing \d+ of \d+ matching cases\./)).toBeVisible();
  });
});
