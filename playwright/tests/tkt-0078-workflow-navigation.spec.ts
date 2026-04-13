// TKT-0078: Unify workflow navigation and dashboard queue logic
import { test, expect } from '@playwright/test';

test.describe('TKT-0078 Workflow Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display unified dashboard with workflow queue', async ({ page }) => {
    // Navigate to dashboard
    await page.getByRole('link', { name: 'Dashboard' }).click();
    
    // Verify dashboard loads with primary navigation
    await expect(page.getByRole('navigation', { name: 'Primary' })).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toBeVisible();
    
    // Check for unified workflow queue section
    await expect(page.getByRole('heading', { name: /workflow queue/i })).toBeVisible();
  });

  test('should navigate between workflows with unified navigation', async ({ page }) => {
    // Start with screening workflow
    await page.getByRole('link', { name: /screening/i }).click();
    await expect(page.getByRole('heading', { name: 'Screening Interpretation' })).toBeVisible();
    
    // Use unified navigation to go to anticoagulant workflow
    await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: /anticoagulant/i }).click();
    await expect(page.getByRole('heading', { name: 'Anticoagulant Interference' })).toBeVisible();
    
    // Verify breadcrumb navigation works
    await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toContainText('Dashboard');
    await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toContainText('Anticoagulant');
  });

  test('should display case queue status in dashboard', async ({ page }) => {
    await page.getByRole('link', { name: 'Dashboard' }).click();
    
    // Look for queue status indicators
    await expect(page.getByText(/open cases/i)).toBeVisible();
    await expect(page.getByText(/in progress/i)).toBeVisible();
    
    // Check for workflow-specific queue items
    const queueSection = page.getByRole('region', { name: /workflow queue/i });
    await expect(queueSection).toBeVisible();
  });

  test('should maintain active case context across navigation', async ({ page }) => {
    // Create a test case first
    await page.getByRole('link', { name: 'New Case' }).click();
    
    // Fill minimal case information
    await page.getByLabel('Patient ID').fill('TEST-PATIENT-001');
    await page.getByLabel('MRN').fill('MRN-001');
    await page.getByLabel('Reason for Consult').fill('Test screening workflow');
    await page.getByLabel('Confirmed Scenario').selectOption('ABNORMAL_SCREENING');
    
    // Navigate to next step
    await page.getByRole('button', { name: 'Next' }).click();
    
    // Navigate away and back - should maintain context
    await page.getByRole('link', { name: 'Dashboard' }).click();
    await page.getByRole('link', { name: /screening/i }).click();
    
    // Verify case context is maintained
    await expect(page.getByLabel('Patient ID')).toHaveValue('TEST-PATIENT-001');
  });

  test('should show workflow shortcuts from case detail', async ({ page }) => {
    // Navigate to a case (assuming one exists or create one)
    await page.goto('/cases/test-case-001');
    
    // Look for workflow shortcuts section
    await expect(page.getByRole('heading', { name: 'Workflow shortcuts' })).toBeVisible();
    
    // Verify all workflow shortcuts are present
    await expect(page.getByRole('link', { name: /screening/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /anticoagulant/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /major hemorrhage/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /dic/i })).toBeVisible();
  });
});
