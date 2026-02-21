import { test, expect } from '../fixtures/electron-app';

test.describe('Progress Page', () => {
  test('should render progress page', async ({ mainWindow }) => {
    await mainWindow.click('[data-page="progress"]');
    await mainWindow.waitForSelector('[data-testid="page-progress"]');
    expect(await mainWindow.isVisible('[data-testid="page-progress"]')).toBe(true);
  });

  test('should show stats overview cards', async ({ mainWindow }) => {
    await mainWindow.click('[data-page="progress"]');
    await mainWindow.waitForSelector('[data-testid="page-progress"]');

    expect(await mainWindow.isVisible('#progress-total-sessions')).toBe(true);
    expect(await mainWindow.isVisible('#progress-total-time')).toBe(true);
    expect(await mainWindow.isVisible('#progress-rudiments-count')).toBe(true);
    expect(await mainWindow.isVisible('#progress-streak')).toBe(true);
  });

  test('should show rudiment progress section', async ({ mainWindow }) => {
    await mainWindow.click('[data-page="progress"]');
    await mainWindow.waitForSelector('[data-testid="page-progress"]');

    expect(await mainWindow.isVisible('#rudiment-progress-list')).toBe(true);
  });

  test('should show session history section', async ({ mainWindow }) => {
    await mainWindow.click('[data-page="progress"]');
    await mainWindow.waitForSelector('[data-testid="page-progress"]');

    expect(await mainWindow.isVisible('#session-history')).toBe(true);
  });

  test('should display empty state message when no sessions', async ({ mainWindow }) => {
    await mainWindow.click('[data-page="progress"]');
    await mainWindow.waitForSelector('[data-testid="page-progress"]');

    const emptyText = await mainWindow.textContent('#session-history');
    expect(emptyText).toContain('No sessions yet');
  });
});
