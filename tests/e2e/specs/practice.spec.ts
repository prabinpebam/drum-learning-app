import { test, expect } from '../fixtures/electron-app';

test.describe('Practice Page', () => {
  test('should navigate to practice page from rudiments', async ({ mainWindow }) => {
    // Navigate to rudiments
    await mainWindow.click('[data-page="rudiments"]');
    await mainWindow.waitForSelector('[data-testid="page-rudiments"]');

    // Click the first rudiment card
    await mainWindow.click('.rudiments__card');
    await mainWindow.waitForSelector('.rudiments__detail-content');

    // Click the practice button
    await mainWindow.click('#start-practice-btn');

    // Should show practice page with transport and sequencer
    await mainWindow.waitForSelector('[data-testid="page-practice"]');
    expect(await mainWindow.isVisible('.transport')).toBe(true);
    expect(await mainWindow.isVisible('.sequencer')).toBe(true);
  });

  test('should display rudiment name in practice header', async ({ mainWindow }) => {
    // Navigate to rudiments and select the first one
    await mainWindow.click('[data-page="rudiments"]');
    await mainWindow.waitForSelector('[data-testid="page-rudiments"]');
    await mainWindow.click('.rudiments__card');
    await mainWindow.waitForSelector('.rudiments__detail-content');
    await mainWindow.click('#start-practice-btn');
    await mainWindow.waitForSelector('[data-testid="page-practice"]');

    // Check that rudiment name is shown
    const title = await mainWindow.textContent('.practice__title');
    expect(title).toBeTruthy();
    expect(title!.length).toBeGreaterThan(0);
  });

  test('should show transport bar with BPM controls', async ({ mainWindow }) => {
    await mainWindow.click('[data-page="rudiments"]');
    await mainWindow.waitForSelector('[data-testid="page-rudiments"]');
    await mainWindow.click('.rudiments__card');
    await mainWindow.waitForSelector('.rudiments__detail-content');
    await mainWindow.click('#start-practice-btn');
    await mainWindow.waitForSelector('[data-testid="page-practice"]');

    // Transport should have play, stop, and BPM controls
    expect(await mainWindow.isVisible('[data-action="play"]')).toBe(true);
    expect(await mainWindow.isVisible('[data-action="stop"]')).toBe(true);
    expect(await mainWindow.isVisible('[data-action="bpm-up"]')).toBe(true);
    expect(await mainWindow.isVisible('[data-action="bpm-down"]')).toBe(true);
    expect(await mainWindow.isVisible('.transport__bpm-value')).toBe(true);
  });

  test('should show live stats panel', async ({ mainWindow }) => {
    await mainWindow.click('[data-page="rudiments"]');
    await mainWindow.waitForSelector('[data-testid="page-rudiments"]');
    await mainWindow.click('.rudiments__card');
    await mainWindow.waitForSelector('.rudiments__detail-content');
    await mainWindow.click('#start-practice-btn');
    await mainWindow.waitForSelector('[data-testid="page-practice"]');

    // Live stats should show accuracy, combo, and hits
    expect(await mainWindow.isVisible('#stat-accuracy')).toBe(true);
    expect(await mainWindow.isVisible('#stat-combo')).toBe(true);
    expect(await mainWindow.isVisible('#stat-hits')).toBe(true);
  });

  test('should increment BPM with up button', async ({ mainWindow }) => {
    await mainWindow.click('[data-page="rudiments"]');
    await mainWindow.waitForSelector('[data-testid="page-rudiments"]');
    await mainWindow.click('.rudiments__card');
    await mainWindow.waitForSelector('.rudiments__detail-content');
    await mainWindow.click('#start-practice-btn');
    await mainWindow.waitForSelector('[data-testid="page-practice"]');

    const initialBpm = await mainWindow.textContent('.transport__bpm-value');
    await mainWindow.click('[data-action="bpm-up"]');
    const newBpm = await mainWindow.textContent('.transport__bpm-value');

    expect(parseInt(newBpm!)).toBe(parseInt(initialBpm!) + 5);
  });

  test('should navigate back to rudiments via back button', async ({ mainWindow }) => {
    await mainWindow.click('[data-page="rudiments"]');
    await mainWindow.waitForSelector('[data-testid="page-rudiments"]');
    await mainWindow.click('.rudiments__card');
    await mainWindow.waitForSelector('.rudiments__detail-content');
    await mainWindow.click('#start-practice-btn');
    await mainWindow.waitForSelector('[data-testid="page-practice"]');

    // Click back
    await mainWindow.click('#practice-back');
    await mainWindow.waitForSelector('[data-testid="page-rudiments"]', { timeout: 10000 });
    expect(await mainWindow.isVisible('[data-testid="page-rudiments"]')).toBe(true);
  });

  test('should show step sequencer with pattern', async ({ mainWindow }) => {
    await mainWindow.click('[data-page="rudiments"]');
    await mainWindow.waitForSelector('[data-testid="page-rudiments"]');
    await mainWindow.click('.rudiments__card');
    await mainWindow.waitForSelector('.rudiments__detail-content');
    await mainWindow.click('#start-practice-btn');
    await mainWindow.waitForSelector('[data-testid="page-practice"]');

    // Sequencer should have active steps
    const activeSteps = await mainWindow.locator('.sequencer__step--active').count();
    expect(activeSteps).toBeGreaterThan(0);
  });

  test('should show timer at 0:00 initially', async ({ mainWindow }) => {
    await mainWindow.click('[data-page="rudiments"]');
    await mainWindow.waitForSelector('[data-testid="page-rudiments"]');
    await mainWindow.click('.rudiments__card');
    await mainWindow.waitForSelector('.rudiments__detail-content');
    await mainWindow.click('#start-practice-btn');
    await mainWindow.waitForSelector('[data-testid="page-practice"]');

    const timer = await mainWindow.textContent('.transport__timer');
    expect(timer).toBe('0:00');
  });
});
