import { test, expect } from '@playwright/test';

test.describe('Workflow Case Prefill', () => {
  test('Clicking Workflow from Cases list preselects case', async ({ page }) => {
    // Go to cases page
    await page.goto('/cases');
    await page.waitForLoadState('networkidle');
    
    // Wait for cases to load
    await page.waitForSelector('table tbody tr', { timeout: 10000 });
    
    // Get first case ID from the table
    const firstRow = page.locator('table tbody tr').first();
    const caseIdCell = await firstRow.locator('td').first().textContent();
    console.log('First case ID:', caseIdCell);
    
    // Click the Workflow button (not Open)
    const workflowButton = firstRow.locator('a:has-text("Workflow")');
    await expect(workflowButton).toBeVisible();
    
    // Get the href to verify it has caseId
    const href = await workflowButton.getAttribute('href');
    console.log('Workflow href:', href);
    expect(href).toContain('caseId=');
    
    // Click and navigate
    await workflowButton.click();
    await page.waitForLoadState('networkidle');
    
    // Verify URL has caseId
    const url = page.url();
    console.log('Current URL:', url);
    expect(url).toContain('caseId=');
    
    // Wait for case context to load
    await page.waitForTimeout(2000);
    
    // Take screenshot for verification
    await page.screenshot({ path: 'test-results/workflows-prefill.png', fullPage: true });
    
    // Verify case context panel shows data (not "No case selected")
    const caseContext = page.locator('text=Case Context');
    await expect(caseContext).toBeVisible();
    
    // Should NOT show "No case selected"
    const noCaseSelected = page.locator('text=No case selected');
    const count = await noCaseSelected.count();
    console.log('"No case selected" count:', count);
    
    if (count > 0) {
      console.log('ERROR: Case context panel shows "No case selected"');
      const panelText = await page.locator('.rounded-lg').filter({ hasText: 'Case Context' }).textContent();
      console.log('Case Context panel content:', panelText);
    }
    
    expect(count, 'Case context should not show "No case selected"').toBe(0);
  });

  test('Opening module from workflows page preselects case', async ({ page }) => {
    // Go to workflows with a case ID
    await page.goto('/workflows?caseId=69da66c5d0562af7e6197dce');
    await page.waitForLoadState('networkidle');
    
    // Wait for case context to load
    await page.waitForTimeout(2000);
    
    // Take screenshot
    await page.screenshot({ path: 'test-results/workflows-landing-prefill.png', fullPage: true });
    
    // Verify case context shows
    const noCaseSelected = page.locator('text=No case selected');
    const count = await noCaseSelected.count();
    console.log('Workflows landing - "No case selected" count:', count);
    
    if (count > 0) {
      console.log('ERROR: Workflows landing shows "No case selected"');
    }
    
    // Click Open on first workflow module
    const openButton = page.locator('a:has-text("Open")').first();
    await expect(openButton).toBeVisible();
    
    const moduleHref = await openButton.getAttribute('href');
    console.log('Module href:', moduleHref);
    
    await openButton.click();
    await page.waitForLoadState('networkidle');
    
    // Wait for module to load
    await page.waitForTimeout(2000);
    
    // Take screenshot
    await page.screenshot({ path: 'test-results/module-prefill.png', fullPage: true });
    
    // Verify case context in module
    const moduleNoCase = page.locator('text=No case selected');
    const moduleCount = await moduleNoCase.count();
    console.log('Module - "No case selected" count:', moduleCount);
    
    expect(moduleCount, 'Module should show case context').toBe(0);
  });
});
