import { test, expect } from '../fixtures/electron-app';

test.describe('Dashboard Practice Calendar', () => {
  test('should render practice calendar heatmap', async ({ mainWindow }) => {
    // Dashboard is the default page after onboarding
    const heatmap = mainWindow.locator('#practice-heatmap');
    await expect(heatmap).toBeVisible();
  });

  test('should show month labels in heatmap', async ({ mainWindow }) => {
    const monthLabels = mainWindow.locator('.dashboard__heatmap-month');
    // At least 12 month labels (could be 13 if spanning year boundary)
    const count = await monthLabels.count();
    expect(count).toBeGreaterThanOrEqual(12);
  });

  test('should show day-of-week labels', async ({ mainWindow }) => {
    const daysCol = mainWindow.locator('.dashboard__heatmap-days');
    await expect(daysCol).toBeVisible();
    await expect(daysCol).toContainText('Mon');
    await expect(daysCol).toContainText('Wed');
    await expect(daysCol).toContainText('Fri');
  });

  test('should render heatmap grid with cells', async ({ mainWindow }) => {
    const grid = mainWindow.locator('.dashboard__heatmap-grid');
    await expect(grid).toBeVisible();

    const cells = mainWindow.locator('.dashboard__heatmap-cell');
    const count = await cells.count();
    // 53 weeks × 7 days = 371 cells
    expect(count).toBe(371);
  });

  test('should have tooltips on heatmap cells', async ({ mainWindow }) => {
    // Non-empty cells (not future placeholders) should have a title
    const cells = mainWindow.locator('.dashboard__heatmap-cell:not(.dashboard__heatmap-cell--empty)');
    const count = await cells.count();
    expect(count).toBeGreaterThan(0);

    // Check the first cell has a "No practice" tooltip (fresh app)
    const title = await cells.first().getAttribute('title');
    expect(title).toContain('No practice on');
  });
});
