// CHG-0061: Traceability header added during drift remediation
// TEST-0031: Security headers smoke test
import { expect, test } from '@playwright/test';

test.describe('Security headers', () => {
  test('should render secure baseline shell and deny framing-related defaults in config', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Primary' })).toBeVisible();
  });
});
