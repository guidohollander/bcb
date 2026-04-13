// CHG-0061: Traceability header added during drift remediation
// TEST-0024: Docs navigation smoke test
import { expect, test } from '@playwright/test';

test.describe('Docs page', () => {
  test('should render docs topics and link to workflows', async ({ page }) => {
    await page.goto('/docs');

    await expect(page.getByRole('heading', { name: 'Docs' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Open Specimen Integrity workflow' })).toBeVisible();
    await page.getByRole('link', { name: 'Open Specimen Integrity workflow' }).click();
    await expect(page).toHaveURL(/\/workflows\/triage$/);
  });
});
