// CHG-0061: Traceability header added during drift remediation
// TEST-0021: Anticoagulant workflow smoke test
import { expect, test } from '@playwright/test';

test.describe('Anticoagulant workflow', () => {
  test('should require case id before evaluation', async ({ page }) => {
    await page.goto('/workflows/anticoagulant');

    await expect(page.getByRole('heading', { name: 'Anticoagulant Interference' })).toBeVisible();
    await page.getByRole('button', { name: 'Evaluate interference' }).click();

    await expect(page.getByText('Case ID is required')).toBeVisible();
  });
});
