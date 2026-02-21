import { test, expect } from '../fixtures/electron-app';

test.describe('Rudiments Page', () => {
  test.beforeEach(async ({ mainWindow }) => {
    const link = mainWindow.locator('.sidebar__link[data-page="rudiments"]');
    await link.click();
  });

  test('should render rudiments page with grid', async ({ mainWindow }) => {
    const page = mainWindow.locator('[data-testid="page-rudiments"]');
    await expect(page).toBeVisible();

    const grid = mainWindow.locator('#rudiments-grid');
    await expect(grid).toBeVisible();
  });

  test('should display all 40 rudiment cards', async ({ mainWindow }) => {
    const cards = mainWindow.locator('.rudiments__card');
    await expect(cards).toHaveCount(40);
  });

  test('should show search input', async ({ mainWindow }) => {
    const search = mainWindow.locator('#rudiment-search');
    await expect(search).toBeVisible();
  });

  test('should filter rudiments by search', async ({ mainWindow }) => {
    const search = mainWindow.locator('#rudiment-search');
    await search.fill('paradiddle');

    const cards = mainWindow.locator('.rudiments__card');
    const count = await cards.count();
    // Should show fewer cards (paradiddle-related ones)
    expect(count).toBeLessThan(40);
    expect(count).toBeGreaterThan(0);
  });

  test('should filter rudiments by category', async ({ mainWindow }) => {
    const categorySelect = mainWindow.locator('#rudiment-category');
    await categorySelect.selectOption('flam');

    const cards = mainWindow.locator('.rudiments__card');
    const count = await cards.count();
    expect(count).toBeLessThan(40);
    expect(count).toBeGreaterThan(0);
  });

  test('should show detail panel when rudiment selected', async ({ mainWindow }) => {
    const firstCard = mainWindow.locator('.rudiments__card').first();
    await firstCard.click();

    const detail = mainWindow.locator('.rudiments__detail-content');
    await expect(detail).toBeVisible();

    const practiceBtn = mainWindow.locator('#start-practice-btn');
    await expect(practiceBtn).toBeVisible();
  });

  test('should show step sequencer in detail panel', async ({ mainWindow }) => {
    const firstCard = mainWindow.locator('.rudiments__card').first();
    await firstCard.click();

    const sequencer = mainWindow.locator('.sequencer');
    await expect(sequencer).toBeVisible();
  });
});
