// Test for Reports API endpoints
// Validates specimen rejection Pareto, critical call run chart, and D-dimer consistency

import { test, expect } from '@playwright/test';

test.describe('Reports API', () => {
  test('GET /api/reports returns valid report data', async ({ request }) => {
    const response = await request.get('/api/reports');
    
    expect(response.status()).toBe(200);
    
    const body = await response.json();
    expect(body).toHaveProperty('data');
    expect(body.data).toHaveProperty('specimenRejectionsPareto');
    expect(body.data).toHaveProperty('criticalCallRunChart');
    
    // Validate specimenRejectionsPareto structure
    const pareto = body.data.specimenRejectionsPareto;
    expect(typeof pareto.totalRejectedCases).toBe('number');
    expect(Array.isArray(pareto.items)).toBe(true);
    
    // Validate criticalCallRunChart structure
    const runChart = body.data.criticalCallRunChart;
    expect(Array.isArray(runChart.points)).toBe(true);
    expect(typeof runChart.averageMinutes).toBe('number');
  });

  test('GET /api/reports/ddimer returns valid D-dimer data', async ({ request }) => {
    const response = await request.get('/api/reports/ddimer');
    
    expect(response.status()).toBe(200);
    
    const body = await response.json();
    expect(body).toHaveProperty('data');
    expect(body.data).toHaveProperty('units');
    expect(body.data).toHaveProperty('mismatches');
    
    // Validate units structure
    const units = body.data.units;
    expect(typeof units.FEU).toBe('number');
    expect(typeof units.DDU).toBe('number');
    
    // Validate mismatches is an array
    expect(Array.isArray(body.data.mismatches)).toBe(true);
  });
});

test.describe('Reports Dashboard', () => {
  test('Dashboard displays reports section without errors', async ({ page }) => {
    // Navigate to dashboard
    await page.goto('/');
    
    // Wait for the page to load
    await page.waitForLoadState('networkidle');
    
    // Verify the Quality Review section is visible
    await expect(page.getByText('Quality Review')).toBeVisible();
    
    // Verify D-dimer section is visible
    await expect(page.getByText('D-dimer unit consistency')).toBeVisible();
    
    // Verify Reports section is visible
    await expect(page.getByText('Reports and quality insights')).toBeVisible();
  });

  test('D-dimer dashboard handles missing assay data gracefully', async ({ page, request }) => {
    // First verify API returns 200 even with edge case data
    const response = await request.get('/api/reports/ddimer');
    expect(response.status()).toBe(200);
    
    // Navigate to dashboard and verify no error boundary is shown
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Should not show error state
    await expect(page.getByText('Something went wrong')).not.toBeVisible();
    
    // D-dimer section should be visible (either with data or empty state)
    await expect(page.getByText('D-dimer unit consistency')).toBeVisible();
  });
});
