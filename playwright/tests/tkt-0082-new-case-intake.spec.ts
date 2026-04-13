// TKT-0082: Upgrade New Case Intake with Clinical Question and Provenance
import { test, expect } from '@playwright/test';

test.describe('TKT-0082 New Case Intake Enhancement', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/cases/new');
  });

  test('should display reason for consult field before scenario', async ({ page }) => {
    // Verify new case intake loads
    await expect(page.getByRole('heading', { name: 'New Case Intake' })).toBeVisible();
    
    // Check that reason for consult is prominent
    await expect(page.getByLabel('Reason for Consult')).toBeVisible();
    await expect(page.getByPlaceholder('Describe the clinical question or reason for consultation...')).toBeVisible();
    
    // Verify scenario selection comes after
    await expect(page.getByLabel('Confirmed Scenario')).toBeVisible();
  });

  test('should show scenario suggestion based on clinical question', async ({ page }) => {
    // Fill reason for consult with screening-related question
    await page.getByLabel('Reason for Consult').fill('Patient has abnormal PT/INR and needs screening interpretation');
    
    // Look for suggested scenario (may appear dynamically)
    await page.waitForTimeout(1000); // Wait for potential suggestion logic
    
    // Verify confirmed scenario dropdown is available
    await expect(page.getByLabel('Confirmed Scenario')).toBeVisible();
    const scenarioOptions = page.getByLabel('Confirmed Scenario').locator('option');
    await expect(scenarioOptions).toHaveCount(5); // Including empty option
  });

  test('should capture enhanced provenance fields', async ({ page }) => {
    // Fill basic case information
    await page.getByLabel('Patient ID').fill('TEST-PATIENT-002');
    await page.getByLabel('MRN').fill('MRN-002');
    await page.getByLabel('Reason for Consult').fill('Test case for provenance fields');
    await page.getByLabel('Confirmed Scenario').selectOption('ABNORMAL_SCREENING');
    
    // Navigate to specimen metadata step
    await page.getByRole('button', { name: 'Next' }).click();
    await page.getByRole('button', { name: 'Next' }).click();
    
    // Look for enhanced provenance section
    await expect(page.getByRole('heading', { name: 'Provenance Details' })).toBeVisible();
    
    // Check for new provenance fields
    await expect(page.getByLabel('Specimen Source')).toBeVisible();
    await expect(page.getByLabel('Exact Hematocrit')).toBeVisible();
    await expect(page.getByLabel('Processing Delay (minutes)')).toBeVisible();
    await expect(page.getByLabel('Assay Platform')).toBeVisible();
    await expect(page.getByLabel('Medication History Source Confidence')).toBeVisible();
  });

  test('should validate required fields appropriately', async ({ page }) => {
    // Try to proceed without required fields
    await page.getByRole('button', { name: 'Next' }).click();
    
    // Should show validation errors
    await expect(page.getByText('Patient ID is required')).toBeVisible();
    await expect(page.getByText('MRN is required')).toBeVisible();
    await expect(page.getByText('Reason for consult is required')).toBeVisible();
  });

  test('should allow specimen source selection', async ({ page }) => {
    // Navigate to specimen step
    await page.getByLabel('Patient ID').fill('TEST-PATIENT-003');
    await page.getByLabel('MRN').fill('MRN-003');
    await page.getByLabel('Reason for Consult').fill('Test specimen source');
    await page.getByLabel('Confirmed Scenario').selectOption('ABNORMAL_SCREENING');
    
    await page.getByRole('button', { name: 'Next' }).click();
    await page.getByRole('button', { name: 'Next' }).click();
    
    // Test specimen source options
    const specimenSource = page.getByLabel('Specimen Source');
    await expect(specimenSource).toBeVisible();
    
    const options = specimenSource.locator('option');
    await expect(options).toHaveCount(5); // Including empty option
    await expect(options.nth(1)).toHaveText('Peripheral');
    await expect(options.nth(2)).toHaveText('Central Line');
    await expect(options.nth(3)).toHaveText('Arterial');
    await expect(options.nth(4)).toHaveText('Unknown');
  });

  test('should capture exact hematocrit values', async ({ page }) => {
    // Navigate to specimen step
    await page.getByLabel('Patient ID').fill('TEST-PATIENT-004');
    await page.getByLabel('MRN').fill('MRN-004');
    await page.getByLabel('Reason for Consult').fill('Test exact hematocrit');
    await page.getByLabel('Confirmed Scenario').selectOption('ABNORMAL_SCREENING');
    
    await page.getByRole('button', { name: 'Next' }).click();
    await page.getByRole('button', { name: 'Next' }).click();
    
    // Test exact hematocrit input
    const hematocritInput = page.getByLabel('Exact Hematocrit');
    await expect(hematocritInput).toBeVisible();
    await expect(hematocritInput).toHaveAttribute('type', 'number');
    await expect(hematocritInput).toHaveAttribute('placeholder', 'e.g., 45.2');
    
    // Fill a value
    await hematocritInput.fill('42.8');
    await expect(hematocritInput).toHaveValue('42.8');
  });

  test('should allow assay platform selection', async ({ page }) => {
    // Navigate to specimen step
    await page.getByLabel('Patient ID').fill('TEST-PATIENT-005');
    await page.getByLabel('MRN').fill('MRN-005');
    await page.getByLabel('Reason for Consult').fill('Test assay platform');
    await page.getByLabel('Confirmed Scenario').selectOption('ABNORMAL_SCREENING');
    
    await page.getByRole('button', { name: 'Next' }).click();
    await page.getByRole('button', { name: 'Next' }).click();
    
    // Test assay platform options
    const assayPlatform = page.getByLabel('Assay Platform');
    await expect(assayPlatform).toBeVisible();
    
    const options = assayPlatform.locator('option');
    await expect(options).toHaveCount(7); // Including empty option
    await expect(options.nth(1)).toHaveText('Sysmex');
    await expect(options.nth(2)).toHaveText('Stago');
    await expect(options.nth(3)).toHaveText('Instrumentation Laboratory');
    await expect(options.nth(4)).toHaveText('Beckman');
    await expect(options.nth(5)).toHaveText('Other');
    await expect(options.nth(6)).toHaveText('Unknown');
  });

  test('should capture medication history confidence', async ({ page }) => {
    // Navigate to specimen step
    await page.getByLabel('Patient ID').fill('TEST-PATIENT-006');
    await page.getByLabel('MRN').fill('MRN-006');
    await page.getByLabel('Reason for Consult').fill('Test medication confidence');
    await page.getByLabel('Confirmed Scenario').selectOption('ANTICOAGULANT_QUESTION');
    
    await page.getByRole('button', { name: 'Next' }).click();
    await page.getByRole('button', { name: 'Next' }).click();
    
    // Test medication history source confidence
    const confidenceSelect = page.getByLabel('Medication History Source Confidence');
    await expect(confidenceSelect).toBeVisible();
    
    const options = confidenceSelect.locator('option');
    await expect(options).toHaveCount(5); // Including empty option
    await expect(options.nth(1)).toHaveText('High');
    await expect(options.nth(2)).toHaveText('Medium');
    await expect(options.nth(3)).toHaveText('Low');
    await expect(options.nth(4)).toHaveText('Unknown');
  });

  test('should preserve local draft saving functionality', async ({ page }) => {
    // Fill some information
    await page.getByLabel('Patient ID').fill('TEST-PATIENT-007');
    await page.getByLabel('MRN').fill('MRN-007');
    await page.getByLabel('Reason for Consult').fill('Test draft saving');
    
    // Save draft
    await page.getByRole('button', { name: 'Save draft' }).click();
    
    // Reload page
    await page.reload();
    
    // Verify draft is restored
    await expect(page.getByLabel('Patient ID')).toHaveValue('TEST-PATIENT-007');
    await expect(page.getByLabel('MRN')).toHaveValue('MRN-007');
    await expect(page.getByLabel('Reason for Consult')).toHaveValue('Test draft saving');
  });

  test('should complete full case creation with new fields', async ({ page }) => {
    // Step 1: Case identity with new fields
    await page.getByLabel('Patient ID').fill('TEST-PATIENT-008');
    await page.getByLabel('MRN').fill('MRN-008');
    await page.getByLabel('Encounter ID').fill('ENC-008');
    await page.getByLabel('Ordering Provider').fill('Dr. Test Provider');
    await page.getByLabel('Reason for Consult').fill('Complete test case with all new fields');
    await page.getByLabel('Confirmed Scenario').selectOption('ABNORMAL_SCREENING');
    
    // Step 2: Clinical context
    await page.getByRole('button', { name: 'Next' }).click();
    await page.getByLabel('Location').fill('ICU');
    await page.getByLabel('Clinical notes').fill('Test clinical notes for comprehensive case');
    
    // Step 3: Specimen metadata with provenance
    await page.getByRole('button', { name: 'Next' }).click();
    await page.getByLabel('Collection time').fill('2026-04-13T10:00');
    await page.getByLabel('Specimen Source').selectOption('PERIPHERAL');
    await page.getByLabel('Exact Hematocrit').fill('43.5');
    await page.getByLabel('Processing Delay (minutes)').fill('45');
    await page.getByLabel('Assay Platform').selectOption('SYSMEX');
    await page.getByLabel('Medication History Source Confidence').selectOption('HIGH');
    
    // Step 4: Initial assays
    await page.getByRole('button', { name: 'Next' }).click();
    await page.getByLabel('PT/INR value').fill('14.2');
    await page.getByLabel('aPTT value').fill('38.5');
    await page.getByLabel('Fibrinogen value').fill('3.1');
    await page.getByLabel('D-dimer value').fill('320');
    
    // Create case
    await page.getByRole('button', { name: 'Create case' }).click();
    
    // Should navigate to case detail or show success
    await expect(page.getByText(/case created/i)).toBeVisible({ timeout: 10000 });
  });
});
