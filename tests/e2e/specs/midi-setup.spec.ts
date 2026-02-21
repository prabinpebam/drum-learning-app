import { test, expect } from '../fixtures/electron-app';

test.describe('MIDI Setup Page', () => {
  test.beforeEach(async ({ mainWindow }) => {
    const midiLink = mainWindow.locator('.sidebar__link[data-page="midi-setup"]');
    await midiLink.click();
  });

  test('should render MIDI setup page', async ({ mainWindow }) => {
    const page = mainWindow.locator('[data-testid="page-midi-setup"]');
    await expect(page).toBeVisible();
  });

  test('should show Enable MIDI button', async ({ mainWindow }) => {
    const enableBtn = mainWindow.locator('#midi-enable-btn');
    await expect(enableBtn).toBeVisible();
  });

  test('should display drum pad grid', async ({ mainWindow }) => {
    const grid = mainWindow.locator('#drum-grid');
    await expect(grid).toBeVisible();

    const pads = mainWindow.locator('.midi-setup__drum-pad');
    await expect(pads).toHaveCount(9); // kick, snare, hihat, tom1-3, crash1-2, ride
  });

  test('should display pad mapping table', async ({ mainWindow }) => {
    const table = mainWindow.locator('.midi-setup__table');
    await expect(table).toBeVisible();

    // Should have rows for all default pad mappings (20 entries)
    const rows = mainWindow.locator('.midi-setup__table tbody tr');
    await expect(rows).toHaveCount(20);
  });

  test('should show hi-hat pedal state display', async ({ mainWindow }) => {
    const hihatState = mainWindow.locator('#hihat-state');
    await expect(hihatState).toBeVisible();
  });
});
