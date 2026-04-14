// CHG-0061: Traceability header added during drift remediation
// TEST-0020 + TEST-0060: Screening workflow smoke test
import { expect, test } from '@playwright/test';

test.describe('Screening workflow', () => {
  test('should require case id before submission', async ({ page }) => {
    await page.goto('/workflows/screening');

    await expect(page.getByRole('heading', { name: 'Screening Interpretation' })).toBeVisible();
    await page.getByRole('button', { name: 'Run screening' }).click();

    await expect(page.getByText('Case ID is required')).toBeVisible();
  });

  test('invalid case id in query falls back gracefully', async ({ page }) => {
    await page.goto('/workflows/screening?caseId=invalid-case-id');

    await expect(page.getByRole('heading', { name: 'Screening Interpretation' })).toBeVisible();
    // Page should load without errors even with invalid case ID
    await expect(page.getByRole('heading', { name: 'Screening Interpretation' })).toBeAttached();
  });
});
