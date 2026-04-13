// CHG-0061: Traceability header added during drift remediation
// TEST-0023: Major hemorrhage workflow smoke test
import { expect, test } from '@playwright/test';

test.describe('Major hemorrhage workflow', () => {
  test('should require case id before rapid mode activation', async ({ page }) => {
    await page.goto('/workflows/major-hemorrhage');

    await expect(page.getByRole('heading', { name: 'Major Hemorrhage Support' })).toBeVisible();
    await page.getByRole('button', { name: 'Activate rapid mode' }).click();

    await expect(page.getByText('Case ID is required')).toBeVisible();
  });
});
