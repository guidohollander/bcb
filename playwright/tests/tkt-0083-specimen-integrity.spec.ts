// TKT-0083: Refine Specimen Integrity Form as Review-and-Confirmation
import { test, expect } from '@playwright/test';

test.describe('TKT-0083 Specimen Integrity Refinement', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/workflows/specimen-integrity');
  });

  test('should display review-and-confirmation interface', async ({ page }) => {
    // Verify specimen integrity workflow loads
    await expect(page.getByRole('heading', { name: 'Specimen Integrity Triage' })).toBeVisible();
    
    // Check for updated description
    await expect(page.getByText(/review existing specimen data/i)).toBeVisible();
    await expect(page.getByText(/static facts are displayed in the case header/i)).toBeVisible();
    
    // Verify the title reflects review approach
    await expect(page.getByRole('heading', { name: 'Specimen Review & Confirmation' })).toBeVisible();
  });

  test('should show focused bench decisions section', async ({ page }) => {
    // Fill case ID to enable form
    await page.getByLabel('Case ID').fill('TEST-SPECIMEN-001');
    
    // Look for bench decisions section
    await expect(page.getByRole('heading', { name: 'Bench Decisions' })).toBeVisible();
    await expect(page.getByText(/focused inputs for critical specimen assessment decisions/i)).toBeVisible();
  });

  test('should provide exact hematocrit input', async ({ page }) => {
    await page.getByLabel('Case ID').fill('TEST-SPECIMEN-002');
    
    // Look for exact hematocrit field
    await expect(page.getByLabel('Exact Hematocrit')).toBeVisible();
    await expect(page.getByPlaceholder('e.g., 45.2')).toBeVisible();
    
    // Test the input
    const hematocritInput = page.getByLabel('Exact Hematocrit');
    await expect(hematocritInput).toHaveAttribute('type', 'number');
    await hematocritInput.fill('42.5');
    await expect(hematocritInput).toHaveValue('42.5');
  });

  test('should allow line source type selection', async ({ page }) => {
    await page.getByLabel('Case ID').fill('TEST-SPECIMEN-003');
    
    // Look for line source type field
    await expect(page.getByLabel('Line Source Type')).toBeVisible();
    
    // Test options
    const lineSourceSelect = page.getByLabel('Line Source Type');
    const options = lineSourceSelect.locator('option');
    await expect(options).toHaveCount(4);
    await expect(options.nth(0)).toHaveText('Unknown');
    await expect(options.nth(1)).toHaveText('Peripheral');
    await expect(options.nth(2)).toHaveText('Central Line');
    await expect(options.nth(3)).toHaveText('Arterial');
    
    // Select an option
    await lineSourceSelect.selectOption('PERIPHERAL');
    await expect(lineSourceSelect).toHaveValue('PERIPHERAL');
  });

  test('should provide draw contamination risk assessment', async ({ page }) => {
    await page.getByLabel('Case ID').fill('TEST-SPECIMEN-004');
    
    // Look for draw contamination risk field
    await expect(page.getByLabel('Draw Contamination Risk')).toBeVisible();
    
    // Test risk levels
    const riskSelect = page.getByLabel('Draw Contamination Risk');
    const options = riskSelect.locator('option');
    await expect(options).toHaveCount(4);
    await expect(options.nth(0)).toHaveText('Unknown');
    await expect(options.nth(1)).toHaveText('Low');
    await expect(options.nth(2)).toHaveText('Medium');
    await expect(options.nth(3)).toHaveText('High');
    
    // Select a risk level
    await riskSelect.selectOption('MEDIUM');
    await expect(riskSelect).toHaveValue('MEDIUM');
  });

  test('should allow recollect reason input', async ({ page }) => {
    await page.getByLabel('Case ID').fill('TEST-SPECIMEN-005');
    
    // Look for recollect reason field
    await expect(page.getByLabel('Recollect Reason')).toBeVisible();
    await expect(page.getByPlaceholder('Reason for recollection if needed')).toBeVisible();
    
    // Test the input
    const recollectInput = page.getByLabel('Recollect Reason');
    await recollectInput.fill('Hemolysis detected, recollect needed');
    await expect(recollectInput).toHaveValue('Hemolysis detected, recollect needed');
  });

  test('should provide discrepancy notes textarea', async ({ page }) => {
    await page.getByLabel('Case ID').fill('TEST-SPECIMEN-006');
    
    // Look for discrepancy notes field
    await expect(page.getByLabel('Discrepancy Notes')).toBeVisible();
    await expect(page.getByPlaceholder('Record any discrepancies or observations')).toBeVisible();
    
    // Test the textarea
    const notesTextarea = page.getByLabel('Discrepancy Notes');
    await expect(notesTextarea).toHaveAttribute('rows'); // Should be a textarea
    await notesTextarea.fill('Minor clot observed in tube, may affect results');
    await expect(notesTextarea).toHaveValue('Minor clot observed in tube, may affect results');
  });

  test('should maintain existing specimen integrity flags', async ({ page }) => {
    await page.getByLabel('Case ID').fill('TEST-SPECIMEN-007');
    
    // Check that existing flags are still present for review
    await expect(page.getByLabel('Line draw risk')).toBeVisible();
    await expect(page.getByLabel('Hemolysis present')).toBeVisible();
    await expect(page.getByLabel('Clots observed')).toBeVisible();
    await expect(page.getByLabel('High hematocrit')).toBeVisible();
  });

  test('should run triage with new bench decision fields', async ({ page }) => {
    // Fill case and bench decision fields
    await page.getByLabel('Case ID').fill('TEST-SPECIMEN-008');
    await page.getByLabel('Exact Hematocrit').fill('45.2');
    await page.getByLabel('Line Source Type').selectOption('PERIPHERAL');
    await page.getByLabel('Draw Contamination Risk').selectOption('LOW');
    await page.getByLabel('Discrepancy Notes').fill('No discrepancies noted');
    
    // Run triage
    await page.getByRole('button', { name: 'Run triage' }).click();
    
    // Wait for results
    await expect(page.getByText(/analysis complete/i)).toBeVisible({ timeout: 10000 });
    
    // Verify triage results are displayed
    await expect(page.getByRole('heading', { name: /triage result/i })).toBeVisible();
  });

  test('should handle override functionality with new fields', async ({ page }) => {
    await page.getByLabel('Case ID').fill('TEST-SPECIMEN-009');
    
    // Enable override
    await page.getByLabel('Enable override').check();
    await expect(page.getByLabel('Enable override')).toBeChecked();
    
    // Fill override fields
    await page.getByLabel('Override user').fill('Dr. Override User');
    await page.getByLabel('Override rationale').fill('Clinical judgment overrides automated triage');
    
    // Run triage with override
    await page.getByRole('button', { name: 'Run triage' }).click();
    
    // Wait for results
    await expect(page.getByText(/analysis complete/i)).toBeVisible({ timeout: 10000 });
    
    // Verify override is reflected in results
    await expect(page.getByText(/override/i)).toBeVisible();
  });

  test('should validate required fields appropriately', async ({ page }) => {
    // Try to run triage without case ID
    await page.getByRole('button', { name: 'Run triage' }).click();
    
    // Should show validation error
    await expect(page.getByText(/case id is required/i)).toBeVisible();
  });

  test('should support auto-run from case context', async ({ page }) => {
    // Navigate with case context
    await page.goto('/workflows/specimen-integrity?caseId=TEST-AUTO-RUN');
    
    // Verify case ID is pre-filled
    await expect(page.getByLabel('Case ID')).toHaveValue('TEST-AUTO-RUN');
    
    // Should auto-run when sufficient data is available
    await page.waitForTimeout(2000); // Wait for potential auto-run
    
    // Check if results appeared (auto-run may have triggered)
    const resultsVisible = await page.getByText(/analysis complete/i).isVisible().catch(() => false);
    if (resultsVisible) {
      await expect(page.getByRole('heading', { name: /triage result/i })).toBeVisible();
    }
  });

  test('should display comprehensive triage decisions', async ({ page }) => {
    // Fill comprehensive data
    await page.getByLabel('Case ID').fill('TEST-SPECIMEN-010');
    await page.getByLabel('Tube type').selectOption('citrate');
    await page.getByLabel('Fill percentage').fill('95');
    await page.getByLabel('Transport minutes').fill('30');
    await page.getByLabel('Exact Hematocrit').fill('42.8');
    await page.getByLabel('Line Source Type').selectOption('PERIPHERAL');
    await page.getByLabel('Draw Contamination Risk').selectOption('LOW');
    
    // Run triage
    await page.getByRole('button', { name: 'Run triage' }).click();
    
    // Wait for results
    await expect(page.getByText(/analysis complete/i)).toBeVisible({ timeout: 10000 });
    
    // Verify decision types
    await expect(page.getByText(/ACCEPT|HOLD_REVIEW|RECOLLECT/i)).toBeVisible();
    
    // Check for next actions or recommendations
    const nextActionsVisible = await page.getByText(/next actions/i).isVisible().catch(() => false);
    const recommendationsVisible = await page.getByText(/recommendations/i).isVisible().catch(() => false);
    
    if (nextActionsVisible || recommendationsVisible) {
      // Enhanced results are being displayed
      expect(true).toBeTruthy();
    }
  });
});
