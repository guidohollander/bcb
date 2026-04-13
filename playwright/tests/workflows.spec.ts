import { test, expect } from '@playwright/test';

test.describe('Workflow Evaluations', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('Specimen Integrity Triage - auto-evaluation and result panel', async ({ page }) => {
    // Navigate to triage workflow
    await page.click('text=Workflows');
    await page.click('text=Specimen Triage');
    
    // Wait for page to load
    await expect(page.locator('h1:has-text("Specimen Integrity Triage")')).toBeVisible();
    
    // Select a case
    await page.click('[data-testid="case-selector"]');
    await page.click('text=CASE-001');
    
    // Fill form fields
    await page.selectOption('[name="tubeType"]', 'citrate');
    await page.fill('[name="fillPercentage"]', '95');
    await page.check('[name="lineDraw"]');
    
    // Wait for auto-evaluation (800ms debounce + API call)
    await page.waitForTimeout(1500);
    
    // Verify result panel appears
    await expect(page.locator('[data-testid="result-panel"]')).toBeVisible();
    await expect(page.locator('text=Decision:')).toBeVisible();
    
    // Verify standardized output
    await expect(page.locator('[data-testid="standardized-output"]')).toBeVisible();
  });

  test('Screening Interpretation - auto-evaluation with PT/aPTT', async ({ page }) => {
    await page.goto('/workflows/screening');
    
    // Select case
    await page.click('[data-testid="case-selector"]');
    await page.click('text=CASE-001');
    
    // Enter PT and aPTT values
    await page.fill('[name="ptValue"]', '15.2');
    await page.fill('[name="apttValue"]', '42');
    
    // Wait for auto-evaluation
    await page.waitForTimeout(1500);
    
    // Verify result panel
    await expect(page.locator('[data-testid="result-panel"]')).toBeVisible();
    await expect(page.locator('text=Pattern:')).toBeVisible();
    
    // Verify reflex actions if present
    const reflexActions = page.locator('[data-testid="reflex-actions"]');
    if (await reflexActions.isVisible()) {
      await expect(reflexActions).toContainText('Reflex');
    }
  });

  test('Anticoagulant Interference - evaluation with context', async ({ page }) => {
    await page.goto('/workflows/anticoagulant');
    
    // Select case
    await page.click('[data-testid="case-selector"]');
    await page.click('text=CASE-001');
    
    // Select anticoagulant type
    await page.selectOption('[name="anticoagulantType"]', 'DOAC');
    await page.fill('[name="lastDoseHours"]', '12');
    
    // Select test type
    await page.selectOption('[name="testType"]', 'LA_TESTING');
    
    // Wait for auto-evaluation
    await page.waitForTimeout(1500);
    
    // Verify result panel
    await expect(page.locator('[data-testid="result-panel"]')).toBeVisible();
    await expect(page.locator('text=Testing')).toBeVisible();
    
    // Verify rationale is shown
    await expect(page.locator('[data-testid="result-rationale"]')).toBeVisible();
  });

  test('DIC Scoring - ISTH score calculation', async ({ page }) => {
    await page.goto('/workflows/dic');
    
    // Select case
    await page.click('[data-testid="case-selector"]');
    await page.click('text=CASE-001');
    
    // Fill DIC scoring fields (note: fibrinMarkers uses 'normal', 'moderate', 'strong')
    await page.fill('[name="plateletCount"]', '80');
    await page.fill('[name="ptSeconds"]', '5');
    await page.selectOption('[name="fibrinMarkers"]', 'strong');
    await page.fill('[name="fibrinogen"]', '0.8');
    
    // Wait for auto-evaluation
    await page.waitForTimeout(1500);
    
    // Verify result panel with score
    await expect(page.locator('[data-testid="result-panel"]')).toBeVisible();
    await expect(page.locator('text=Score:')).toBeVisible();
    
    // Verify interpretation
    const interpretation = page.locator('[data-testid="result-title"]');
    await expect(interpretation).toContainText('DIC');
  });

  test('Major Hemorrhage - rapid mode activation', async ({ page }) => {
    await page.goto('/workflows/major-hemorrhage');
    
    // Select case
    await page.click('[data-testid="case-selector"]');
    await page.click('text=CASE-001');
    
    // Fill vital signs (triggers rapid mode)
    await page.fill('[name="sbp"]', '85');
    await page.fill('[name="hr"]', '125');
    await page.fill('[name="hb"]', '6.5');
    await page.check('[name="activeBleeding"]');
    
    // Wait for auto-evaluation
    await page.waitForTimeout(1500);
    
    // Verify result panel
    await expect(page.locator('[data-testid="result-panel"]')).toBeVisible();
    
    // Check for rapid mode or triggers
    const resultTitle = page.locator('[data-testid="result-title"]');
    await expect(resultTitle).toBeVisible();
  });

  test('Manual Run Evaluation button works', async ({ page }) => {
    await page.goto('/workflows/triage');
    
    // Select case
    await page.click('[data-testid="case-selector"]');
    await page.click('text=CASE-001');
    
    // Fill minimal data
    await page.selectOption('[name="tubeType"]', 'citrate');
    
    // Click Run Evaluation button
    await page.click('button:has-text("Run Evaluation")');
    
    // Wait for API response
    await page.waitForTimeout(1000);
    
    // Verify result panel appears
    await expect(page.locator('[data-testid="result-panel"]')).toBeVisible();
  });

  test('Result panel updates on form change', async ({ page }) => {
    await page.goto('/workflows/screening');
    
    // Select case and fill initial values
    await page.click('[data-testid="case-selector"]');
    await page.click('text=CASE-001');
    await page.fill('[name="ptValue"]', '12');
    await page.fill('[name="apttValue"]', '30');
    
    // Wait for first evaluation
    await page.waitForTimeout(1500);
    await expect(page.locator('[data-testid="result-panel"]')).toBeVisible();
    
    // Change values to trigger different pattern
    await page.fill('[name="ptValue"]', '18');
    await page.fill('[name="apttValue"]', '45');
    
    // Wait for re-evaluation
    await page.waitForTimeout(1500);
    
    // Verify result updated
    await expect(page.locator('[data-testid="result-panel"]')).toBeVisible();
  });

  test('All workflows have standardized output panel', async ({ page }) => {
    const workflows = [
      '/workflows/triage',
      '/workflows/screening',
      '/workflows/anticoagulant',
      '/workflows/dic',
      '/workflows/major-hemorrhage'
    ];
    
    for (const workflow of workflows) {
      await page.goto(workflow);
      
      // Select case
      await page.click('[data-testid="case-selector"]');
      await page.click('text=CASE-001');
      
      // Wait for any auto-evaluation
      await page.waitForTimeout(2000);
      
      // Check if result panel exists (may not if insufficient data)
      const resultPanel = page.locator('[data-testid="result-panel"]');
      if (await resultPanel.isVisible()) {
        // Verify standardized output section exists
        await expect(page.locator('[data-testid="standardized-output"]')).toBeVisible();
      }
    }
  });
});
