// CHG-0062: Final feature slice validations for workflow command center context
import { expect, test } from '@playwright/test';

test.describe('Later change slices', () => {
  test('supports standardized outputs, docs deep links, and workflow command center widgets', async ({ page }) => {
    await page.goto('/docs');
    await expect(page.getByText('Governance and data policy')).toBeVisible();
    await page.getByRole('link', { name: 'Open Screening workflow' }).click();
    await expect(page).toHaveURL(/\/workflows\/screening$/);
    await expect(page.getByRole('link', { name: 'Context help' })).toBeVisible();

    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Workflow command center' })).toBeVisible();
    await expect(page.getByRole('link', { name: /Protocol version/i })).toBeVisible();
  });
});
