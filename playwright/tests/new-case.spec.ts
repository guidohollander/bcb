// CHG-0061: Traceability header added during drift remediation
// TEST-0018: New case wizard smoke test
import { expect, test } from '@playwright/test';

test.describe('New case wizard', () => {
  test('should load blank by default and allow sample helper + blank validation path', async ({ page }) => {
    await page.goto('/cases/new');

    await expect(page.getByRole('heading', { name: 'New Case Intake' })).toBeVisible();
    await expect(page.locator('#patientId')).toHaveValue('');
    await expect(page.locator('#mrn')).toHaveValue('');

    await page.getByRole('button', { name: 'Use sample data (unique name)' }).click();
    await expect(page.locator('#patientId')).toHaveValue(/PAT-2026-/);
    await expect(page.locator('#mrn')).toHaveValue(/MRN-2026-/);

    await page.getByRole('button', { name: 'Load blank form' }).click();
    await page.getByRole('button', { name: 'Next' }).first().click();

    await expect(page.getByText('Patient ID is required')).toBeVisible();
    await expect(page.getByText('MRN is required')).toBeVisible();
  });
});
