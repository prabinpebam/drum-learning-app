import { test, expect } from '../fixtures/electron-app';

test.describe('Settings Page', () => {
  test.beforeEach(async ({ mainWindow }) => {
    // Navigate to settings
    const settingsLink = mainWindow.locator('.sidebar__link[data-page="settings"]');
    await settingsLink.click();
  });

  test('should render settings form', async ({ mainWindow }) => {
    const form = mainWindow.locator('#settings-form');
    await expect(form).toBeVisible();
  });

  test('should display all settings sections', async ({ mainWindow }) => {
    const sections = mainWindow.locator('.settings__section');
    await expect(sections).toHaveCount(6); // General, Azure, Google, MIDI, Practice, Data Management
  });

  test('should load default theme value', async ({ mainWindow }) => {
    const themeSelect = mainWindow.locator('#settings-theme');
    await expect(themeSelect).toHaveValue('dark');
  });

  test('should load default BPM value', async ({ mainWindow }) => {
    const bpmInput = mainWindow.locator('#settings-bpm');
    await expect(bpmInput).toHaveValue('80');
  });

  test('should load default MIDI channel', async ({ mainWindow }) => {
    const channelInput = mainWindow.locator('#settings-midi-channel');
    await expect(channelInput).toHaveValue('10');
  });

  test('should save settings successfully', async ({ mainWindow }) => {
    // Change BPM
    const bpmInput = mainWindow.locator('#settings-bpm');
    await bpmInput.fill('120');

    // Save
    const saveBtn = mainWindow.locator('button[type="submit"]');
    await saveBtn.click();

    // Check success message
    const status = mainWindow.locator('#settings-save-status');
    await expect(status).toHaveText('Settings saved');
  });

  test('should toggle password visibility', async ({ mainWindow }) => {
    const keyInput = mainWindow.locator('#settings-azure-key');
    const toggleBtn = mainWindow.locator('#toggle-azure-key');

    // Default is password
    await expect(keyInput).toHaveAttribute('type', 'password');

    // Click toggle
    await toggleBtn.click();
    await expect(keyInput).toHaveAttribute('type', 'text');

    // Click again
    await toggleBtn.click();
    await expect(keyInput).toHaveAttribute('type', 'password');
  });

  test('should persist settings across page navigation', async ({ mainWindow }) => {
    // Change BPM and save
    const bpmInput = mainWindow.locator('#settings-bpm');
    await bpmInput.fill('150');
    const saveBtn = mainWindow.locator('button[type="submit"]');
    await saveBtn.click();

    // Navigate away
    const dashboardLink = mainWindow.locator('.sidebar__link[data-page="dashboard"]');
    await dashboardLink.click();

    // Navigate back
    const settingsLink = mainWindow.locator('.sidebar__link[data-page="settings"]');
    await settingsLink.click();

    // Verify persisted value
    const bpmInputReloaded = mainWindow.locator('#settings-bpm');
    await expect(bpmInputReloaded).toHaveValue('150');
  });
});
