import { test, expect } from '../fixtures/electron-app';

test.describe('Free Play Page', () => {
  test('should render free play page', async ({ mainWindow }) => {
    await mainWindow.click('[data-page="free-play"]');
    await mainWindow.waitForSelector('[data-testid="page-free-play"]');
    expect(await mainWindow.isVisible('[data-testid="page-free-play"]')).toBe(true);
  });

  test('should show drum pad grid', async ({ mainWindow }) => {
    await mainWindow.click('[data-page="free-play"]');
    await mainWindow.waitForSelector('[data-testid="page-free-play"]');

    const pads = await mainWindow.locator('.free-play__pad').count();
    expect(pads).toBe(9); // 9 drum pads
  });

  test('should show metronome toggle', async ({ mainWindow }) => {
    await mainWindow.click('[data-page="free-play"]');
    await mainWindow.waitForSelector('[data-testid="page-free-play"]');

    expect(await mainWindow.isVisible('#fp-metronome-toggle')).toBe(true);
  });

  test('should show live stats', async ({ mainWindow }) => {
    await mainWindow.click('[data-page="free-play"]');
    await mainWindow.waitForSelector('[data-testid="page-free-play"]');

    expect(await mainWindow.isVisible('#fp-total-hits')).toBe(true);
    expect(await mainWindow.isVisible('#fp-hits-per-min')).toBe(true);
    expect(await mainWindow.isVisible('#fp-last-pad')).toBe(true);
  });

  test('should increment hit count on pad click', async ({ mainWindow }) => {
    await mainWindow.click('[data-page="free-play"]');
    await mainWindow.waitForSelector('[data-testid="page-free-play"]');

    // Click the snare pad
    await mainWindow.click('[data-pad="snare"]');
    const totalHits = await mainWindow.textContent('#fp-total-hits');
    expect(parseInt(totalHits!)).toBeGreaterThanOrEqual(1);
  });

  test('should show recording controls', async ({ mainWindow }) => {
    await mainWindow.click('[data-page="free-play"]');
    await mainWindow.waitForSelector('[data-testid="page-free-play"]');

    expect(await mainWindow.isVisible('#fp-record-btn')).toBe(true);
    expect(await mainWindow.isVisible('#fp-playback-btn')).toBe(true);
    expect(await mainWindow.isVisible('#fp-clear-btn')).toBe(true);
  });

  test('should toggle record button on click', async ({ mainWindow }) => {
    await mainWindow.click('[data-page="free-play"]');
    await mainWindow.waitForSelector('[data-testid="page-free-play"]');

    // Initially shows "Record"
    const initialText = await mainWindow.textContent('#fp-record-btn');
    expect(initialText).toContain('Record');

    // Click to start recording — should change to "Stop"
    await mainWindow.click('#fp-record-btn');
    const recordingText = await mainWindow.textContent('#fp-record-btn');
    expect(recordingText).toContain('Stop');

    // Click again to stop recording — should change back to "Record"
    await mainWindow.click('#fp-record-btn');
    const stoppedText = await mainWindow.textContent('#fp-record-btn');
    expect(stoppedText).toContain('Record');
  });
});
