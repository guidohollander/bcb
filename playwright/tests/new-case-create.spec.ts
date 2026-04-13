// CHG-0061: Traceability header added during drift remediation
// TEST-0051: Dev sample case creation smoke test
import { expect, test } from '@playwright/test';

test.describe('New case create', () => {
  test('should create a sample case from the helper-populated wizard', async ({ page }) => {
    await page.goto('/cases/new');

    await expect(page.getByRole('heading', { name: 'New Case Intake' })).toBeVisible();

    await page.getByRole('button', { name: 'Use sample data (unique name)' }).click();

    await page.getByRole('button', { name: 'Next' }).first().click();
    await page.getByRole('button', { name: 'Next' }).first().click();
    await page.getByRole('button', { name: 'Next' }).first().click();

    await page.getByRole('button', { name: 'Create case' }).click();

    await expect(page).toHaveURL(/\/cases\/.+/ , { timeout: 15000 });
  });
});
