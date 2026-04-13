// CHG-0062: Case detail workflow command links and context propagation
// TEST-0017 + TEST-0060: Case detail route and shortcut context
import { expect, test } from '@playwright/test';

test.describe('Case detail', () => {
  test('should handle an unknown case id gracefully', async ({ page }) => {
    await page.goto('/cases/unknown-case-id');

    await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toBeVisible();
    await expect(page.getByText('unknown case id')).toBeVisible();
  });

  test('workflow shortcut should prefill case context', async ({ page }) => {
    await page.goto('/cases/new');
    await page.getByRole('button', { name: 'Next' }).first().click();
    await page.getByRole('button', { name: 'Next' }).first().click();
    await page.getByRole('button', { name: 'Next' }).first().click();
    await page.getByRole('button', { name: 'Create case' }).click();

    await expect(page).toHaveURL(/\/cases\/.+/);
    await expect(page.getByRole('heading', { name: 'Workflow shortcuts' })).toBeVisible();

    const pathCaseId = page.url().split('/cases/')[1]?.split('?')[0] ?? '';
    const caseId = pathCaseId.trim();

    const screeningCard = page.locator('article', { hasText: 'Screening Interpretation' });
    await screeningCard.getByRole('link', { name: 'Launch with case', exact: true }).click();

    await expect(page).toHaveURL(new RegExp(`/workflows/screening\\?caseId=${caseId}`));
    await expect(page.locator('#caseId')).toHaveValue(caseId);
  });
});
