import { test, expect } from '../fixtures/electron-app';

test.describe('Onboarding Flow', () => {
  // Note: Onboarding shows when onboardingComplete is false (which is the default).
  // Since each e2e test starts with fresh settings (DRUMFLOW_TEST_DATA_DIR), onboarding will show.
  // We use rawWindow here so the fixture does NOT auto-dismiss onboarding.

  test('should show onboarding on first launch', async ({ rawWindow }) => {
    await rawWindow.waitForSelector('.onboarding-overlay');
    expect(await rawWindow.isVisible('.onboarding-overlay')).toBe(true);
  });

  test('should show welcome step initially', async ({ rawWindow }) => {
    await rawWindow.waitForSelector('.onboarding__step--active');
    const title = await rawWindow.textContent('.onboarding__title');
    expect(title).toContain('Welcome');
  });

  test('should navigate through steps', async ({ rawWindow }) => {
    await rawWindow.waitForSelector('.onboarding__step--active');

    // Click Next to go to step 1 (Experience)
    await rawWindow.click('[data-action="onboarding-next"]');
    await rawWindow.waitForTimeout(300);
    const title = await rawWindow.textContent('.onboarding__step--active .onboarding__title');
    expect(title).toContain('experience');
  });

  test('should require experience level before proceeding from step 1', async ({ rawWindow }) => {
    await rawWindow.waitForSelector('.onboarding__step--active');

    // Go to step 1
    await rawWindow.click('[data-action="onboarding-next"]');
    await rawWindow.waitForTimeout(300);

    // Try to go to step 2 without selecting experience — should stay on step 1
    await rawWindow.click('[data-action="onboarding-next"]');
    await rawWindow.waitForTimeout(300);
    const title = await rawWindow.textContent('.onboarding__step--active .onboarding__title');
    expect(title).toContain('experience');
  });

  test('should complete full onboarding flow', async ({ rawWindow }) => {
    await rawWindow.waitForSelector('.onboarding__step--active');

    // Step 0 → Next
    await rawWindow.click('[data-action="onboarding-next"]');
    await rawWindow.waitForTimeout(200);

    // Step 1 → select experience, then Next
    await rawWindow.locator('input[name="experience"][value="beginner"]').click();
    await rawWindow.click('[data-action="onboarding-next"]');
    await rawWindow.waitForTimeout(200);

    // Step 2 → select a goal, then Next
    await rawWindow.locator('input[name="goals"]').first().click();
    await rawWindow.click('[data-action="onboarding-next"]');
    await rawWindow.waitForTimeout(200);

    // Step 3 → skip MIDI
    await rawWindow.click('[data-action="onboarding-skip-midi"]');
    await rawWindow.waitForTimeout(200);

    // Step 4 → click "Start Drumming"
    const finishBtn = rawWindow.locator('[data-action="onboarding-finish"]');
    await expect(finishBtn).toBeVisible();
    await finishBtn.click();

    // Overlay should be removed, dashboard should appear
    await rawWindow.waitForSelector('.onboarding-overlay', { state: 'detached' });
    const pageTitle = rawWindow.locator('.page-header__title');
    await expect(pageTitle).toHaveText('Dashboard');
  });

  test('should show progress dots', async ({ rawWindow }) => {
    await rawWindow.waitForSelector('.onboarding__step--active');
    const dots = await rawWindow.locator('.onboarding__dot').count();
    expect(dots).toBe(5);

    // First dot should be active
    const activeDot = await rawWindow.locator('.onboarding__dot--active').count();
    expect(activeDot).toBe(1);
  });
});
