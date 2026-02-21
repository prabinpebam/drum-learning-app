import { test, expect } from '../fixtures/electron-app';

test.describe('Lessons Page', () => {
  test('should render lessons page', async ({ mainWindow }) => {
    await mainWindow.click('[data-page="lessons"]');
    await mainWindow.waitForSelector('[data-testid="page-lessons"]');
    expect(await mainWindow.isVisible('[data-testid="page-lessons"]')).toBe(true);
  });

  test('should show welcome screen with suggested prompts', async ({ mainWindow }) => {
    await mainWindow.click('[data-page="lessons"]');
    await mainWindow.waitForSelector('[data-testid="page-lessons"]');

    expect(await mainWindow.isVisible('.lessons__welcome')).toBe(true);
    const prompts = await mainWindow.locator('.lessons__prompt-btn').count();
    expect(prompts).toBeGreaterThan(0);
  });

  test('should show new chat button', async ({ mainWindow }) => {
    await mainWindow.click('[data-page="lessons"]');
    await mainWindow.waitForSelector('[data-testid="page-lessons"]');

    expect(await mainWindow.isVisible('#new-conversation')).toBe(true);
  });

  test('should show chat input area', async ({ mainWindow }) => {
    await mainWindow.click('[data-page="lessons"]');
    await mainWindow.waitForSelector('[data-testid="page-lessons"]');

    expect(await mainWindow.isVisible('#chat-input')).toBe(true);
    expect(await mainWindow.isVisible('#send-btn')).toBe(true);
  });

  test('should show conversation sidebar', async ({ mainWindow }) => {
    await mainWindow.click('[data-page="lessons"]');
    await mainWindow.waitForSelector('[data-testid="page-lessons"]');

    expect(await mainWindow.isVisible('.lessons__sidebar')).toBe(true);
  });
});
