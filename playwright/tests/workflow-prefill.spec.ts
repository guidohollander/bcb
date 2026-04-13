import { test, expect } from '@playwright/test';

test.describe('Workflow Case Prefill', () => {
  test('Workflow button has correct href with caseId', async ({ page }) => {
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
    
    // Navigate directly to the href (simulating the button click)
    await page.goto(href!);
    await page.waitForLoadState('networkidle');
    
    // Verify URL has caseId
    const url = page.url();
    console.log('Current URL:', url);
    expect(url).toContain('caseId=');
    
    // Wait for case context to load (client-side fetch)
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
    // First get a valid case ID from the API
    const casesResponse = await page.request.get('/api/cases');
    const casesData = await casesResponse.json();
    const firstCaseId = casesData.data?.[0]?.id;
    console.log('First case ID from API:', firstCaseId);
    
    expect(firstCaseId).toBeDefined();
    
    // Go to workflows with the valid case ID
    await page.goto(`/workflows?caseId=${firstCaseId}`);
    await page.waitForLoadState('networkidle');
    
    // Wait for case context to load
    await page.waitForTimeout(2000);
    
    // Take screenshot
    await page.screenshot({ path: 'test-results/workflows-landing-prefill.png', fullPage: true });
    
    // Get the page HTML to debug
    const pageContent = await page.content();
    await page.evaluate((content) => {
      console.log('Page HTML:', content.substring(0, 2000));
    }, pageContent);
    
    // Verify case context shows
    const noCaseSelected = page.locator('text=No case selected');
    const count = await noCaseSelected.count();
    console.log('Workflows landing - "No case selected" count:', count);
    
    if (count > 0) {
      console.log('ERROR: Workflows landing shows "No case selected"');
      // Get the Case Context panel content
      const panelContent = await page.locator('div:has-text("Case Context")').first().textContent();
      console.log('Case Context panel:', panelContent);
    }
    
    expect(count, 'Case context should be shown').toBe(0);
  });
});
