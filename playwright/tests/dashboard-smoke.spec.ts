// CHG-0063: Dashboard smoke tests for action-first hierarchy and accessibility landmarks
// TEST-0015: Dashboard shell smoke test
import { expect, test } from '@playwright/test';

test.describe('Dashboard smoke', () => {
  test('should render dashboard hierarchy with primary actions first', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('navigation', { name: 'Primary' })).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Primary workflow actions' })).toBeVisible();
    await expect(page.getByRole('link', { name: /New Case/ })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Operational overview' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Reports and quality insights' })).toBeVisible();
  });

  test('primary nav remains accessible while visually lightweight', async ({ page }) => {
    await page.goto('/');

    const primaryNav = page.getByRole('navigation', { name: 'Primary' });
    await expect(primaryNav.getByRole('link', { name: 'Dashboard' })).toBeVisible();
    await expect(primaryNav.getByRole('link', { name: 'Workflows' })).toBeVisible();
    await expect(primaryNav.getByRole('link', { name: 'Docs' })).toBeVisible();
  });
});
