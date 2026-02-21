import { test as base, type ElectronApplication, type Page } from '@playwright/test';
import { _electron as electron } from 'playwright';
import path from 'path';
import fs from 'fs';
import os from 'os';

type ElectronFixtures = {
  electronApp: ElectronApplication;
  mainWindow: Page;
  /** A raw window that does NOT auto-dismiss onboarding — for onboarding tests. */
  rawWindow: Page;
};

/**
 * Dismiss the onboarding wizard by clicking through all steps.
 * This is used by the mainWindow fixture so existing tests are not blocked.
 */
async function dismissOnboarding(window: Page): Promise<void> {
  // Wait a moment for the app to initialise
  const overlay = window.locator('.onboarding-overlay');
  const isVisible = await overlay.isVisible({ timeout: 3000 }).catch(() => false);
  if (!isVisible) return; // No onboarding showing — nothing to do

  // Step 0 (Welcome) → click Next
  await window.click('[data-action="onboarding-next"]');

  // Step 1 (Experience) → select first option, then Next
  await window.locator('.onboarding__step--active input[name="experience"][value="beginner"]').click();
  await window.click('[data-action="onboarding-next"]');

  // Step 2 (Goals) → select first goal, then Next
  await window.locator('.onboarding__step--active input[name="goals"]').first().click();
  await window.click('[data-action="onboarding-next"]');

  // Step 3 (MIDI) → skip for now (goes to step 4)
  await window.click('[data-action="onboarding-skip-midi"]');

  // Step 4 (Complete) → click "Start Drumming"
  await window.click('[data-action="onboarding-finish"]');

  // Wait for overlay to be removed and dashboard to appear
  await overlay.waitFor({ state: 'detached', timeout: 5000 });
}

export const test = base.extend<ElectronFixtures>({
  electronApp: async ({}, use) => {
    // Create a temp dir so each test gets clean store state
    const testDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'drumflow-test-'));

    const electronApp = await electron.launch({
      args: [path.join(__dirname, '../../../dist-electron/main/main.js')],
      env: {
        ...process.env,
        NODE_ENV: 'test',
        DRUMFLOW_TEST_DATA_DIR: testDataDir,
      },
    });

    await use(electronApp);
    await electronApp.close();

    // Clean up temp dir
    fs.rmSync(testDataDir, { recursive: true, force: true });
  },

  mainWindow: async ({ electronApp }, use) => {
    const window = await electronApp.firstWindow();
    await window.waitForLoadState('domcontentloaded');
    // Automatically dismiss onboarding so existing tests aren't blocked
    await dismissOnboarding(window);
    await use(window);
  },

  rawWindow: async ({ electronApp }, use) => {
    const window = await electronApp.firstWindow();
    await window.waitForLoadState('domcontentloaded');
    // Do NOT dismiss onboarding — let the test interact with it
    await use(window);
  },
});

export { expect } from '@playwright/test';
