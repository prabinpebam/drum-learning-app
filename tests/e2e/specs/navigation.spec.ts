import { test, expect } from '../fixtures/electron-app';

test.describe('Sidebar Navigation', () => {
  test('should navigate to Settings page', async ({ mainWindow }) => {
    const settingsLink = mainWindow.locator('.sidebar__link[data-page="settings"]');
    await settingsLink.click();

    const pageTitle = mainWindow.locator('.page-header__title');
    await expect(pageTitle).toHaveText('Settings');
  });

  test('should navigate to Progress page', async ({ mainWindow }) => {
    const progressLink = mainWindow.locator('.sidebar__link[data-page="progress"]');
    await progressLink.click();

    const pageTitle = mainWindow.locator('.page-header__title');
    await expect(pageTitle).toHaveText('Progress');
  });

  test('should highlight active nav item', async ({ mainWindow }) => {
    const settingsLink = mainWindow.locator('.sidebar__link[data-page="settings"]');
    await settingsLink.click();

    await expect(settingsLink).toHaveClass(/sidebar__link--active/);
    await expect(settingsLink).toHaveAttribute('aria-current', 'page');
  });

  test('should show sub-navigation items', async ({ mainWindow }) => {
    const rudimentsLink = mainWindow.locator('.sidebar__link[data-page="rudiments"]');
    await expect(rudimentsLink).toBeVisible();
  });

  test('should navigate to sub-nav item', async ({ mainWindow }) => {
    const rudimentsLink = mainWindow.locator('.sidebar__link[data-page="rudiments"]');
    await rudimentsLink.click();

    const pageTitle = mainWindow.locator('.page-header__title');
    await expect(pageTitle).toHaveText('Rudiments');
  });
});
