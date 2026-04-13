// TKT-0080: Deepen screening interpretation with next-test planning
import { test, expect } from '@playwright/test';

test.describe('TKT-0080 Screening Enhancement', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/workflows/screening');
  });

  test('should display enhanced screening interpretation workflow', async ({ page }) => {
    // Verify screening workflow loads
    await expect(page.getByRole('heading', { name: 'Screening Interpretation' })).toBeVisible();
    
    // Look for enhanced interpretation section
    await expect(page.getByRole('heading', { name: 'Interpretation Results' })).toBeVisible();
  });

  test('should provide next-test planning recommendations', async ({ page }) => {
    // Fill required case information
    await page.getByLabel('Case ID').fill('TEST-SCREENING-001');
    
    // Add some screening context
    await page.getByLabel('PT/INR value').fill('15.2');
    await page.getByLabel('PT/INR unit').selectOption('ratio');
    await page.getByLabel('aPTT value').fill('45.3');
    await page.getByLabel('aPTT unit').selectOption('seconds');
    
    // Run screening
    await page.getByRole('button', { name: 'Run screening' }).click();
    
    // Wait for results
    await expect(page.getByText(/analysis complete/i)).toBeVisible({ timeout: 10000 });
    
    // Look for next-test planning section
    await expect(page.getByRole('heading', { name: 'Next Test Planning' })).toBeVisible();
    
    // Check for specific recommendations
    await expect(page.getByText(/recommended follow-up/i)).toBeVisible();
    await expect(page.getByText(/additional testing/i)).toBeVisible();
  });

  test('should show structured interpretation categories', async ({ page }) => {
    // Fill case and run screening
    await page.getByLabel('Case ID').fill('TEST-SCREENING-002');
    await page.getByLabel('PT/INR value').fill('12.5');
    await page.getByLabel('aPTT value').fill('38.2');
    await page.getByRole('button', { name: 'Run screening' }).click();
    
    // Wait for results
    await expect(page.getByText(/analysis complete/i)).toBeVisible({ timeout: 10000 });
    
    // Look for interpretation categories
    await expect(page.getByText(/coagulation status/i)).toBeVisible();
    await expect(page.getByText(/risk assessment/i)).toBeVisible();
    await expect(page.getByText(/clinical correlation/i)).toBeVisible();
  });

  test('should provide detailed assay analysis', async ({ page }) => {
    // Fill comprehensive assay data
    await page.getByLabel('Case ID').fill('TEST-SCREENING-003');
    await page.getByLabel('PT/INR value').fill('18.7');
    await page.getByLabel('aPTT value').fill('52.1');
    await page.getByLabel('Fibrinogen value').fill('2.8');
    await page.getByLabel('Fibrinogen unit').selectOption('g/L');
    await page.getByLabel('D-dimer value').fill('850');
    await page.getByLabel('D-dimer unit').selectOption('FEU');
    
    // Run screening
    await page.getByRole('button', { name: 'Run screening' }).click();
    
    // Wait for detailed analysis
    await expect(page.getByText(/analysis complete/i)).toBeVisible({ timeout: 10000 });
    
    // Check for detailed assay breakdown
    await expect(page.getByText(/pt\/inr interpretation/i)).toBeVisible();
    await expect(page.getByText(/aptt interpretation/i)).toBeVisible();
    await expect(page.getByText(/fibrinogen assessment/i)).toBeVisible();
    await expect(page.getByText(/d-dimer significance/i)).toBeVisible();
  });

  test('should suggest specific next tests based on results', async ({ page }) => {
    // Fill abnormal results to trigger recommendations
    await page.getByLabel('Case ID').fill('TEST-SCREENING-004');
    await page.getByLabel('PT/INR value').fill('25.3');
    await page.getByLabel('aPTT value').fill('78.9');
    await page.getByLabel('D-dimer value').fill('2500');
    
    // Run screening
    await page.getByRole('button', { name: 'Run screening' }).click();
    
    // Wait for results
    await expect(page.getByText(/analysis complete/i)).toBeVisible({ timeout: 10000 });
    
    // Look for specific test recommendations
    await expect(page.getByText(/consider thrombin time/i)).toBeVisible();
    await expect(page.getByText(/mixing study/i)).toBeVisible();
    await expect(page.getByText(/factor assays/i)).toBeVisible();
  });

  test('should provide risk stratification', async ({ page }) => {
    // Fill case data
    await page.getByLabel('Case ID').fill('TEST-SCREENING-005');
    await page.getByLabel('PT/INR value').fill('14.2');
    await page.getByLabel('aPTT value').fill('41.8');
    await page.getByRole('button', { name: 'Run screening' }).click();
    
    // Wait for results
    await expect(page.getByText(/analysis complete/i)).toBeVisible({ timeout: 10000 });
    
    // Look for risk stratification
    await expect(page.getByText(/risk level/i)).toBeVisible();
    await expect(page.getByText(/low|moderate|high/i)).toBeVisible();
    await expect(page.getByText(/clinical urgency/i)).toBeVisible();
  });

  test('should include clinical decision support', async ({ page }) => {
    // Fill case data
    await page.getByLabel('Case ID').fill('TEST-SCREENING-006');
    await page.getByLabel('PT/INR value').fill('16.8');
    await page.getByLabel('aPTT value').fill('44.2');
    await page.getByRole('button', { name: 'Run screening' }).click();
    
    // Wait for results
    await expect(page.getByText(/analysis complete/i)).toBeVisible({ timeout: 10000 });
    
    // Look for clinical decision support
    await expect(page.getByText(/clinical recommendations/i)).toBeVisible();
    await expect(page.getByText(/monitoring suggestions/i)).toBeVisible();
    await expect(page.getByText(/consultation criteria/i)).toBeVisible();
  });

  test('should allow result export and documentation', async ({ page }) => {
    // Run screening first
    await page.getByLabel('Case ID').fill('TEST-SCREENING-007');
    await page.getByLabel('PT/INR value').fill('15.5');
    await page.getByLabel('aPTT value').fill('42.3');
    await page.getByRole('button', { name: 'Run screening' }).click();
    
    // Wait for results
    await expect(page.getByText(/analysis complete/i)).toBeVisible({ timeout: 10000 });
    
    // Look for export options
    await expect(page.getByRole('button', { name: /export/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /save to case/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /generate report/i })).toBeVisible();
  });

  test('should handle normal results appropriately', async ({ page }) => {
    // Fill normal results
    await page.getByLabel('Case ID').fill('TEST-SCREENING-008');
    await page.getByLabel('PT/INR value').fill('11.2');
    await page.getByLabel('aPTT value').fill('32.5');
    await page.getByLabel('Fibrinogen value').fill('3.2');
    await page.getByLabel('D-dimer value').fill('250');
    
    // Run screening
    await page.getByRole('button', { name: 'Run screening' }).click();
    
    // Wait for results
    await expect(page.getByText(/analysis complete/i)).toBeVisible({ timeout: 10000 });
    
    // Check for normal result interpretation
    await expect(page.getByText(/within normal limits/i)).toBeVisible();
    await expect(page.getByText(/no acute coagulopathy/i)).toBeVisible();
    await expect(page.getByText(/routine follow-up/i)).toBeVisible();
  });
});
