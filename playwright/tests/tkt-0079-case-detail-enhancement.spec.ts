// TKT-0079: Enhance case detail with clinical summary
import { test, expect } from '@playwright/test';

test.describe('TKT-0079 Case Detail Enhancement', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to a test case
    await page.goto('/cases/test-case-001');
  });

  test('should display enhanced clinical summary section', async ({ page }) => {
    // Look for the clinical summary section
    await expect(page.getByRole('heading', { name: 'Clinical Summary' })).toBeVisible();
    
    // Verify key clinical summary components
    await expect(page.getByText(/patient identifiers/i)).toBeVisible();
    await expect(page.getByText(/clinical context/i)).toBeVisible();
    await expect(page.getByText(/specimen information/i)).toBeVisible();
  });

  test('should show structured patient demographics', async ({ page }) => {
    const clinicalSection = page.getByRole('region', { name: /clinical summary/i });
    
    // Check for patient demographics
    await expect(clinicalSection.getByText(/patient id/i)).toBeVisible();
    await expect(clinicalSection.getByText(/mrn/i)).toBeVisible();
    await expect(clinicalSection.getByText(/encounter/i)).toBeVisible();
    await expect(clinicalSection.getByText(/ordering provider/i)).toBeVisible();
  });

  test('should display case status and urgency indicators', async ({ page }) => {
    // Look for status indicators
    await expect(page.getByRole('status')).toBeVisible();
    
    // Check for urgency indicators
    await expect(page.getByText(/urgency/i)).toBeVisible();
    await expect(page.getByText(/routine|priority|stat/i)).toBeVisible();
    
    // Verify scenario information
    await expect(page.getByText(/scenario/i)).toBeVisible();
  });

  test('should show anticoagulant exposure summary', async ({ page }) => {
    // Look for anticoagulant information
    await expect(page.getByText(/anticoagulant exposure/i)).toBeVisible();
    
    // Check for structured anticoagulant data
    const anticoagulantSection = page.getByRole('region', { name: /anticoagulant/i });
    if (await anticoagulantSection.isVisible()) {
      await expect(anticoagulantSection.getByText(/type/i)).toBeVisible();
      await expect(anticoagulantSection.getByText(/last dose/i)).toBeVisible();
    }
  });

  test('should display specimen provenance details', async ({ page }) => {
    // Look for specimen provenance section
    await expect(page.getByText(/specimen provenance/i)).toBeVisible();
    
    // Check for provenance fields from TKT-0082
    await expect(page.getByText(/collection time/i)).toBeVisible();
    await expect(page.getByText(/tube type/i)).toBeVisible();
    await expect(page.getByText(/transport time/i)).toBeVisible();
    
    // Check for enhanced provenance if available
    const provenanceSection = page.getByRole('region', { name: /provenance/i });
    if (await provenanceSection.isVisible()) {
      await expect(provenanceSection.getByText(/specimen source/i)).toBeVisible();
      await expect(provenanceSection.getByText(/assay platform/i)).toBeVisible();
    }
  });

  test('should show clinical risk factors', async ({ page }) => {
    // Look for risk factor assessment
    await expect(page.getByText(/risk factors/i)).toBeVisible();
    
    // Check for specific risk factors
    await expect(page.getByText(/bleeding symptoms/i)).toBeVisible();
    await expect(page.getByText(/thrombotic risk/i)).toBeVisible();
    await expect(page.getByText(/dic risk factors/i)).toBeVisible();
    await expect(page.getByText(/pregnancy status/i)).toBeVisible();
  });

  test('should display initial assay results summary', async ({ page }) => {
    // Look for assay results section
    await expect(page.getByText(/initial assays/i)).toBeVisible();
    
    // Check for common assay results
    const assaySection = page.getByRole('region', { name: /assay results/i });
    if (await assaySection.isVisible()) {
      await expect(assaySection.getByText(/pt\/inr/i)).toBeVisible();
      await expect(assaySection.getByText(/aptt/i)).toBeVisible();
      await expect(assaySection.getByText(/fibrinogen/i)).toBeVisible();
      await expect(assaySection.getByText(/d-dimer/i)).toBeVisible();
    }
  });

  test('should provide workflow status overview', async ({ page }) => {
    // Look for workflow status section
    await expect(page.getByRole('heading', { name: 'Workflow Status' })).toBeVisible();
    
    // Check for individual workflow statuses
    await expect(page.getByText(/specimen integrity/i)).toBeVisible();
    await expect(page.getByText(/screening/i)).toBeVisible();
    await expect(page.getByText(/anticoagulant/i)).toBeVisible();
    await expect(page.getByText(/dic/i)).toBeVisible();
    await expect(page.getByText(/major hemorrhage/i)).toBeVisible();
  });

  test('should show active alerts and notifications', async ({ page }) => {
    // Look for alerts section
    const alertsSection = page.getByRole('region', { name: /alerts/i });
    if (await alertsSection.isVisible()) {
      await expect(alertsSection.getByRole('alert')).toBeVisible();
    }
    
    // Check for notification system
    await expect(page.getByRole('button', { name: /notifications/i })).toBeVisible();
  });

  test('should allow quick actions from case detail', async ({ page }) => {
    // Look for quick action buttons
    await expect(page.getByRole('button', { name: /edit case/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /add note/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /export/i })).toBeVisible();
    
    // Verify workflow shortcuts are present
    await expect(page.getByRole('heading', { name: 'Workflow shortcuts' })).toBeVisible();
  });
});
