import { test, expect } from '../fixtures/electron-app';

test.describe('TE Theme', () => {
  test.beforeEach(async ({ mainWindow }) => {
    // Navigate to settings
    const settingsLink = mainWindow.locator('.sidebar__link[data-page="settings"]');
    await settingsLink.click();
  });

  test('should apply te-dark theme from settings dropdown', async ({ mainWindow }) => {
    const themeSelect = mainWindow.locator('#settings-theme');
    await themeSelect.selectOption('te-dark');

    const saveBtn = mainWindow.locator('button[type="submit"]');
    await saveBtn.click();

    const html = mainWindow.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'te-dark');
  });

  test('should apply te-light theme from settings dropdown', async ({ mainWindow }) => {
    const themeSelect = mainWindow.locator('#settings-theme');
    await themeSelect.selectOption('te-light');

    const saveBtn = mainWindow.locator('button[type="submit"]');
    await saveBtn.click();

    const html = mainWindow.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'te-light');
  });

  test('should show TE Dark and TE Light options in theme dropdown', async ({ mainWindow }) => {
    const options = mainWindow.locator('#settings-theme option');
    const values = await options.evaluateAll((els) =>
      els.map((el) => (el as HTMLOptionElement).value)
    );
    expect(values).toContain('te-dark');
    expect(values).toContain('te-light');
  });

  test('should apply lowercase text-transform on headings with TE theme', async ({ mainWindow }) => {
    const themeSelect = mainWindow.locator('#settings-theme');
    await themeSelect.selectOption('te-dark');

    const saveBtn = mainWindow.locator('button[type="submit"]');
    await saveBtn.click();

    const pageTitle = mainWindow.locator('.page-header__title');
    const textTransform = await pageTitle.evaluate(
      (el) => window.getComputedStyle(el).textTransform
    );
    expect(textTransform).toBe('lowercase');
  });

  test('should use TE accent color variable with TE theme', async ({ mainWindow }) => {
    const themeSelect = mainWindow.locator('#settings-theme');
    await themeSelect.selectOption('te-dark');

    const saveBtn = mainWindow.locator('button[type="submit"]');
    await saveBtn.click();

    // Check that the --accent-primary CSS variable resolves to #F26200
    const accentColor = await mainWindow.evaluate(() =>
      window.getComputedStyle(document.documentElement).getPropertyValue('--accent-primary').trim()
    );
    expect(accentColor).toBe('#F26200');
  });

  test('should persist TE theme across page navigation', async ({ mainWindow }) => {
    const themeSelect = mainWindow.locator('#settings-theme');
    await themeSelect.selectOption('te-dark');

    const saveBtn = mainWindow.locator('button[type="submit"]');
    await saveBtn.click();

    // Navigate to dashboard
    const dashboardLink = mainWindow.locator('.sidebar__link[data-page="dashboard"]');
    await dashboardLink.click();

    const html = mainWindow.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'te-dark');

    // Navigate back to settings
    const settingsLink = mainWindow.locator('.sidebar__link[data-page="settings"]');
    await settingsLink.click();

    await expect(html).toHaveAttribute('data-theme', 'te-dark');
  });

  test('should cycle through all themes via sidebar toggle', async ({ mainWindow }) => {
    const toggle = mainWindow.locator('#theme-toggle');
    const html = mainWindow.locator('html');

    // Start at dark (default)
    await expect(html).toHaveAttribute('data-theme', 'dark');

    // dark → light
    await toggle.click();
    await expect(html).toHaveAttribute('data-theme', 'light');

    // light → te-dark
    await toggle.click();
    await expect(html).toHaveAttribute('data-theme', 'te-dark');

    // te-dark → te-light
    await toggle.click();
    await expect(html).toHaveAttribute('data-theme', 'te-light');

    // te-light → dark (wrap around)
    await toggle.click();
    await expect(html).toHaveAttribute('data-theme', 'dark');
  });
});
