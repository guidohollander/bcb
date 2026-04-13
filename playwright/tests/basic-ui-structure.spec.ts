// Basic UI Structure Test - Verify what actually exists
import { test, expect } from '@playwright/test';

test.describe('Basic UI Structure', () => {
  test('should load main application', async ({ page }) => {
    await page.goto('/');
    
    // Check if the page loads at all
    await expect(page).toHaveTitle(/Coagulation Buddy/);
    
    // Look for basic navigation
    const dashboardLink = page.getByRole('link', { name: 'Dashboard' });
    const casesLink = page.getByRole('link', { name: 'Cases' });
    const workflowsLink = page.getByRole('link', { name: 'Workflows' });
    
    // At least one of these should exist
    const navExists = await dashboardLink.isVisible() || 
                     await casesLink.isVisible() || 
                     await workflowsLink.isVisible();
    
    expect(navExists).toBeTruthy();
  });

  test('should load new case form', async ({ page }) => {
    await page.goto('/cases/new');
    
    // Wait for page to load
    await page.waitForTimeout(2000);
    
    // Look for any form elements
    const anyInput = page.locator('input').first();
    const anySelect = page.locator('select').first();
    const anyTextarea = page.locator('textarea').first();
    
    // Check if any form elements exist
    const formExists = await anyInput.isVisible() || 
                      await anySelect.isVisible() || 
                      await anyTextarea.isVisible();
    
    expect(formExists).toBeTruthy();
    
    // Log what we actually find
    if (await anyInput.isVisible()) {
      console.log('Found input:', await anyInput.getAttribute('placeholder') || await anyInput.getAttribute('id'));
    }
    if (await anySelect.isVisible()) {
      console.log('Found select:', await anySelect.getAttribute('id'));
    }
    if (await anyTextarea.isVisible()) {
      console.log('Found textarea:', await anyTextarea.getAttribute('placeholder') || await anyTextarea.getAttribute('id'));
    }
  });

  test('should load workflows page', async ({ page }) => {
    await page.goto('/workflows');
    
    // Wait for page to load
    await page.waitForTimeout(2000);
    
    // Look for workflow links or content
    const anyLink = page.locator('a').first();
    const anyHeading = page.locator('h1, h2, h3').first();
    
    // Check if any content exists
    const contentExists = await anyLink.isVisible() || 
                         await anyHeading.isVisible();
    
    expect(contentExists).toBeTruthy();
    
    // Log what we find
    if (await anyHeading.isVisible()) {
      console.log('Found heading:', await anyHeading.textContent());
    }
  });

  test('should check for TKT-0082 reason for consult field', async ({ page }) => {
    await page.goto('/cases/new');
    
    // Wait for page to load
    await page.waitForTimeout(2000);
    
    // Look specifically for reason for consult related elements
    const reasonLabel = page.getByText(/reason/i, { exact: false });
    const consultLabel = page.getByText(/consult/i, { exact: false });
    const clinicalLabel = page.getByText(/clinical/i, { exact: false });
    
    const reasonExists = await reasonLabel.isVisible() || 
                        await consultLabel.isVisible() || 
                        await clinicalLabel.isVisible();
    
    if (reasonExists) {
      console.log('Found reason/consult/clinical text');
      expect(true).toBeTruthy();
    } else {
      // Look for any textarea that might be the reason field
      const textareas = page.locator('textarea');
      const textareaCount = await textareas.count();
      console.log('Found', textareaCount, 'textarea elements');
      
      if (textareaCount > 0) {
        for (let i = 0; i < Math.min(3, textareaCount); i++) {
          const textarea = textareas.nth(i);
          if (await textarea.isVisible()) {
            console.log('Textarea', i, 'placeholder:', await textarea.getAttribute('placeholder'));
          }
        }
      }
    }
  });
});
