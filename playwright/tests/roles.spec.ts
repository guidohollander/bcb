// CHG-0061: Traceability header added during drift remediation
// TEST-0027 + TEST-0059: Role visibility and config access
import { expect, test } from '@playwright/test';

test.describe('Role-aware navigation', () => {
  test('should hide config for technologist and show it for admin', async ({ page }) => {
    await page.goto('/');

    const primaryNav = page.getByRole('navigation', { name: 'Primary' });

    await page.locator('#role-switcher').selectOption('technologist');
    await expect(primaryNav.getByRole('link', { name: 'Config' })).toHaveCount(0);

    await page.locator('#role-switcher').selectOption('admin');
    await expect(primaryNav.getByRole('link', { name: 'Config' })).toBeVisible();
  });

  test('config page should load for admin after role switch', async ({ page }) => {
    await page.goto('/');
    await page.locator('#role-switcher').selectOption('admin');
    await page.goto('/config');

    await expect(page.getByRole('heading', { name: 'Config' })).toBeVisible();
    await expect(page.getByText('Admin editor for protocol versions, thresholds, and assay notes.')).toBeVisible();
    await expect(page.getByText('Config access denied')).toHaveCount(0);
  });
});
