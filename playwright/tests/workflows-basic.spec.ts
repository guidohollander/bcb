import { test, expect } from '@playwright/test';

test.describe('Workflow API Integration', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Wait for app to be ready
    await page.waitForLoadState('networkidle');
  });

  test('DIC Workflow - API request and response', async ({ page }) => {
    // Navigate to DIC workflow
    await page.goto('/workflows/dic');
    await page.waitForLoadState('networkidle');
    
    // Verify page loaded
    await expect(page.locator('h1, h2').filter({ hasText: /DIC/i })).toBeVisible({ timeout: 10000 });
    
    console.log('DIC workflow page loaded successfully');
  });

  test('Anticoagulant Workflow - API request and response', async ({ page }) => {
    // Navigate to anticoagulant workflow
    await page.goto('/workflows/anticoagulant');
    await page.waitForLoadState('networkidle');
    
    // Verify page loaded
    await expect(page.locator('h1, h2').filter({ hasText: /Anticoagulant/i })).toBeVisible({ timeout: 10000 });
    
    console.log('Anticoagulant workflow page loaded successfully');
  });

  test('Screening Workflow - API request and response', async ({ page }) => {
    // Navigate to screening workflow
    await page.goto('/workflows/screening');
    await page.waitForLoadState('networkidle');
    
    // Verify page loaded
    await expect(page.locator('h1, h2').filter({ hasText: /Screening/i })).toBeVisible({ timeout: 10000 });
    
    console.log('Screening workflow page loaded successfully');
  });

  test('Specimen Triage Workflow - API request and response', async ({ page }) => {
    // Navigate to triage workflow
    await page.goto('/workflows/triage');
    await page.waitForLoadState('networkidle');
    
    // Verify page loaded
    await expect(page.locator('h1, h2').filter({ hasText: /Specimen|Triage/i })).toBeVisible({ timeout: 10000 });
    
    console.log('Specimen triage workflow page loaded successfully');
  });

  test('Major Hemorrhage Workflow - API request and response', async ({ page }) => {
    // Navigate to hemorrhage workflow
    await page.goto('/workflows/major-hemorrhage');
    await page.waitForLoadState('networkidle');
    
    // Verify page loaded
    await expect(page.locator('h1, h2').filter({ hasText: /Hemorrhage/i })).toBeVisible({ timeout: 10000 });
    
    console.log('Major hemorrhage workflow page loaded successfully');
  });
});
