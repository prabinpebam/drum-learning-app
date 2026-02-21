import { test, expect } from '../fixtures/electron-app';

test.describe('Videos Page', () => {
  test('should render videos page', async ({ mainWindow }) => {
    await mainWindow.click('[data-page="videos"]');
    await mainWindow.waitForSelector('[data-testid="page-videos"]');
    expect(await mainWindow.isVisible('[data-testid="page-videos"]')).toBe(true);
  });

  test('should show playlist and search tabs', async ({ mainWindow }) => {
    await mainWindow.click('[data-page="videos"]');
    await mainWindow.waitForSelector('[data-testid="page-videos"]');

    expect(await mainWindow.isVisible('[data-tab="playlist"]')).toBe(true);
    expect(await mainWindow.isVisible('[data-tab="search"]')).toBe(true);
  });

  test('should show add URL input', async ({ mainWindow }) => {
    await mainWindow.click('[data-page="videos"]');
    await mainWindow.waitForSelector('[data-testid="page-videos"]');

    expect(await mainWindow.isVisible('#video-url-input')).toBe(true);
    expect(await mainWindow.isVisible('#add-url-btn')).toBe(true);
  });

  test('should show empty state when no videos', async ({ mainWindow }) => {
    await mainWindow.click('[data-page="videos"]');
    await mainWindow.waitForSelector('[data-testid="page-videos"]');

    const content = await mainWindow.textContent('#videos-content');
    expect(content).toContain('No videos in your playlist');
  });

  test('should switch to search tab', async ({ mainWindow }) => {
    await mainWindow.click('[data-page="videos"]');
    await mainWindow.waitForSelector('[data-testid="page-videos"]');

    await mainWindow.click('[data-tab="search"]');
    expect(await mainWindow.isVisible('#youtube-search-input')).toBe(true);
    expect(await mainWindow.isVisible('#youtube-search-btn')).toBe(true);
  });
});
