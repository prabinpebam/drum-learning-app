import { test, expect } from '../fixtures/electron-app';

test.describe('Data Export/Import', () => {
  test('should show export and import buttons on settings page', async ({ mainWindow }) => {
    await mainWindow.click('[data-page="settings"]');
    await mainWindow.waitForSelector('[data-testid="page-settings"]');

    expect(await mainWindow.isVisible('#data-export-btn')).toBe(true);
    expect(await mainWindow.isVisible('#data-import-btn')).toBe(true);
  });

  test('should show data management section', async ({ mainWindow }) => {
    await mainWindow.click('[data-page="settings"]');
    await mainWindow.waitForSelector('[data-testid="page-settings"]');

    const sectionText = await mainWindow.textContent('[data-testid="page-settings"]');
    expect(sectionText).toContain('Data Management');
  });
});
