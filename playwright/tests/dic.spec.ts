// CHG-0061: Traceability header added during drift remediation
// TEST-0022: DIC workflow smoke test
import { expect, test } from '@playwright/test';

test.describe('DIC workflow', () => {
  test('should require eligibility confirmation before scoring', async ({ page }) => {
    await page.goto('/workflows/dic');

    await expect(page.getByRole('heading', { name: 'DIC Scoring' })).toBeVisible();
    await page.getByRole('button', { name: 'Calculate score' }).click();

    await expect(page.getByText('Case ID is required')).toBeVisible();
  });
});
