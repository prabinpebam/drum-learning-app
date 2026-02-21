import { test, expect } from '../fixtures/electron-app';

test.describe('Theme Toggle', () => {
  test('should switch to light theme when toggle clicked', async ({ mainWindow }) => {
    const themeToggle = mainWindow.locator('#theme-toggle');
    await themeToggle.click();

    const theme = await mainWindow.getAttribute('html', 'data-theme');
    expect(theme).toBe('light');
  });

  test('should cycle back to dark theme after full toggle cycle', async ({ mainWindow }) => {
    const themeToggle = mainWindow.locator('#theme-toggle');
    await themeToggle.click(); // dark → light
    await themeToggle.click(); // light → te-dark
    await themeToggle.click(); // te-dark → te-light
    await themeToggle.click(); // te-light → dark

    const theme = await mainWindow.getAttribute('html', 'data-theme');
    expect(theme).toBe('dark');
  });

  test('should update toggle button aria-label', async ({ mainWindow }) => {
    const themeToggle = mainWindow.locator('#theme-toggle');

    // Default dark theme - label says switch to light
    await expect(themeToggle).toHaveAttribute('aria-label', 'Switch to light theme');

    await themeToggle.click();
    await expect(themeToggle).toHaveAttribute('aria-label', 'Switch to dark theme');
  });
});
