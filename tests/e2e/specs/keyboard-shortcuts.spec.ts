import { test, expect } from '../fixtures/electron-app';

test.describe('Keyboard Shortcuts', () => {
  test('should show shortcuts overlay on Shift+?', async ({ mainWindow }) => {
    await mainWindow.keyboard.press('Shift+?');
    await mainWindow.waitForSelector('.shortcuts-overlay');
    expect(await mainWindow.isVisible('.shortcuts-overlay')).toBe(true);
  });

  test('should close shortcuts overlay on Escape', async ({ mainWindow }) => {
    await mainWindow.keyboard.press('Shift+?');
    await mainWindow.waitForSelector('.shortcuts-overlay');
    await mainWindow.keyboard.press('Escape');
    await mainWindow.waitForSelector('.shortcuts-overlay', { state: 'detached' });
    expect(await mainWindow.isVisible('.shortcuts-overlay')).toBe(false);
  });

  test('should navigate to dashboard with key 1', async ({ mainWindow }) => {
    // Navigate away from dashboard first
    await mainWindow.keyboard.press('2');
    await mainWindow.waitForSelector('[data-testid="page-lessons"]');

    // Now press 1 to go back to dashboard
    await mainWindow.keyboard.press('1');
    await mainWindow.waitForSelector('[data-testid="page-dashboard"]');
    expect(await mainWindow.isVisible('[data-testid="page-dashboard"]')).toBe(true);
  });
});
