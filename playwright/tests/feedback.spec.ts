// CHG-0061: Traceability header added during drift remediation
// TEST-0028: Status feedback smoke test
import { expect, test } from '@playwright/test';

test.describe('Status feedback', () => {
  test('should show standardized error state on config page for non-admin role', async ({ page }) => {
    await page.goto('/config?role=technologist');

    await expect(page.getByText('Config access denied')).toBeVisible();
    await expect(page.getByText('Only admin users can view configuration management.')).toBeVisible();
  });
});
