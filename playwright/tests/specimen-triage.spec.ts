// CHG-0061: Traceability header added during drift remediation
// TEST-0019: Specimen triage workflow smoke test
import { expect, test } from '@playwright/test';

test.describe('Specimen triage workflow', () => {
  test('should require case id before triage submission', async ({ page }) => {
    await page.goto('/workflows/triage');

    await expect(page.getByRole('heading', { name: 'Specimen Integrity Triage' })).toBeVisible();
    await page.getByRole('button', { name: 'Run triage' }).click();

    await expect(page.getByText('Case ID is required')).toBeVisible();
  });
});
