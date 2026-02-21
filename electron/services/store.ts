import Store from 'electron-store';
import type { UserSettings } from '../../src/types/settings';
import { DEFAULT_SETTINGS } from '../../src/types/settings';

const DATA_VERSION = 1;

interface StoreSchema {
  dataVersion: number;
  settings: UserSettings;
}

const storeOptions: Record<string, unknown> = {
  name: 'drum-learning-app',
  defaults: {
    dataVersion: DATA_VERSION,
    settings: DEFAULT_SETTINGS,
  },
};

// Use a separate directory for test isolation
if (process.env.DRUMFLOW_TEST_DATA_DIR) {
  storeOptions.cwd = process.env.DRUMFLOW_TEST_DATA_DIR;
}

const store = new Store<StoreSchema>(storeOptions as ConstructorParameters<typeof Store<StoreSchema>>[0]);

/**
 * Run data migrations if the stored version is behind the current version.
 */
export function runMigrations(): void {
  const storedVersion = store.get('dataVersion', 0);

  if (storedVersion < DATA_VERSION) {
    // Future migrations go here:
    // if (storedVersion < 2) { migrateV1toV2(store); }

    store.set('dataVersion', DATA_VERSION);
  }
}

export function getSettings(): UserSettings {
  return store.get('settings', DEFAULT_SETTINGS);
}

export function saveSettings(settings: UserSettings): { success: boolean } {
  store.set('settings', settings);
  return { success: true };
}

export default store;
