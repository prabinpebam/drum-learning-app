import { test, expect } from '../fixtures/electron-app';

test.describe('App Launch', () => {
  test('should open main window with correct title', async ({ electronApp, mainWindow }) => {
    const title = await mainWindow.title();
    expect(title).toBe('DrumFlow');
  });

  test('should have correct app name', async ({ electronApp }) => {
    const appName = await electronApp.evaluate(async ({ app }) => {
      return app.getName();
    });
    expect(appName).toBe('drum-learning-app');
  });

  test('should display sidebar navigation', async ({ mainWindow }) => {
    const sidebar = mainWindow.locator('.sidebar');
    await expect(sidebar).toBeVisible();
  });

  test('should display main content area', async ({ mainWindow }) => {
    const mainContent = mainWindow.locator('.main-content');
    await expect(mainContent).toBeVisible();
  });

  test('should default to dark theme', async ({ mainWindow }) => {
    const theme = await mainWindow.getAttribute('html', 'data-theme');
    expect(theme).toBe('dark');
  });

  test('should show Dashboard as default page', async ({ mainWindow }) => {
    const pageTitle = mainWindow.locator('.page-header__title');
    await expect(pageTitle).toHaveText('Dashboard');
  });
});
