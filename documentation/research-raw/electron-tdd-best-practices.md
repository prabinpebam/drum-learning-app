# Electron + TDD Best Practices Research

## 1. Recommended Project Structure

```
drum-learning-app/
├── electron/                    # Main process code
│   ├── main.ts                  # App entry, BrowserWindow creation
│   ├── preload.ts               # contextBridge preload script
│   ├── ipc/                     # IPC handler modules
│   │   ├── lessons.ts
│   │   ├── youtube.ts
│   │   ├── settings.ts
│   │   ├── midi.ts
│   │   └── index.ts             # Registers all handlers
│   └── services/                # Main-process services
│       ├── store.ts             # electron-store / JSON persistence
│       ├── azure-openai.ts      # AzureOpenAI client wrapper
│       └── youtube-api.ts       # YouTube Data API v3 wrapper
├── src/                         # Renderer process (front-end UI)
│   ├── index.html
│   ├── main.ts
│   ├── App.ts
│   ├── components/
│   ├── pages/
│   ├── styles/
│   │   ├── tokens.css           # Design tokens
│   │   ├── theme-dark.css
│   │   └── theme-light.css
│   ├── assets/                  # SVGs, illustrations, fonts
│   └── types/                   # Shared TypeScript types
├── tests/
│   ├── unit/                    # Vitest unit tests
│   │   ├── main/
│   │   └── renderer/
│   └── e2e/                     # Playwright e2e tests
│       ├── fixtures/
│       ├── page-objects/
│       └── specs/
├── resources/                   # App icons, installer assets
├── data/                        # Pre-curated JSON (videos, rudiments)
├── documentation/
├── electron-builder.yml
├── vite.config.ts
├── vitest.config.ts
├── playwright.config.ts
├── tsconfig.json
├── package.json
└── .gitignore
```

**Key principles:**
- `electron/` = Node.js main process (full Node access, IPC handlers, file I/O)
- `src/` = Chromium renderer (no direct Node.js access)
- `electron/preload.ts` = bridge via `contextBridge`
- `tests/` = separate, mirrors source structure

---

## 2. Vitest Configuration for Electron

### vitest.config.ts

```typescript
import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',          // For main-process tests
    include: ['tests/unit/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include: ['electron/**/*.ts', 'src/**/*.ts'],
      exclude: ['**/*.d.ts', '**/types/**'],
    },
    alias: {
      '@electron': path.resolve(__dirname, 'electron'),
      '@src': path.resolve(__dirname, 'src'),
    },
  },
});
```

For renderer tests needing DOM: `// @vitest-environment jsdom` in-file comment.

### Mocking Electron Modules

```typescript
// tests/unit/__mocks__/electron.ts
import { vi } from 'vitest';

export const app = {
  getPath: vi.fn().mockReturnValue('/mock/path'),
  whenReady: vi.fn().mockResolvedValue(undefined),
  on: vi.fn(),
  quit: vi.fn(),
};

export const BrowserWindow = vi.fn().mockImplementation(() => ({
  loadURL: vi.fn(),
  loadFile: vi.fn(),
  webContents: { send: vi.fn(), on: vi.fn(), openDevTools: vi.fn() },
  on: vi.fn(),
  show: vi.fn(),
  close: vi.fn(),
}));

export const ipcMain = {
  handle: vi.fn(),
  on: vi.fn(),
  removeHandler: vi.fn(),
};

export const ipcRenderer = {
  invoke: vi.fn(),
  on: vi.fn(),
  send: vi.fn(),
  removeListener: vi.fn(),
};

export const contextBridge = {
  exposeInMainWorld: vi.fn(),
};
```

### TDD Pattern: Decouple Handler Logic from IPC Registration

```typescript
// electron/ipc/settings.ts
import Store from 'electron-store';

const store = new Store();

// Pure logic — easy to test
export function getSettings() {
  return store.get('settings', {});
}

export function saveSettings(settings: Record<string, unknown>) {
  store.set('settings', settings);
  return { success: true };
}

// Thin registration wrapper
export function registerSettingsHandlers(ipcMain: Electron.IpcMain) {
  ipcMain.handle('settings:get', () => getSettings());
  ipcMain.handle('settings:save', (_event, settings) => saveSettings(settings));
}
```

### Testing Renderer Code with Preload API

```typescript
// @vitest-environment jsdom
const mockElectronAPI = {
  getSettings: vi.fn().mockResolvedValue({ apiKey: 'abc123' }),
  saveSettings: vi.fn().mockResolvedValue({ success: true }),
};

beforeEach(() => {
  (globalThis as any).window.electronAPI = mockElectronAPI;
});
```

### IPC Contract Types (Shared)

```typescript
// src/types/ipc-channels.ts
export const IPC_CHANNELS = {
  SETTINGS_GET: 'settings:get',
  SETTINGS_SAVE: 'settings:save',
  YOUTUBE_SEARCH: 'youtube:search',
  LESSON_GENERATE: 'lesson:generate',
  MIDI_LIST_DEVICES: 'midi:list-devices',
} as const;
```

---

## 3. Playwright E2E for Electron

### Configuration

```typescript
// playwright.config.ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e/specs',
  timeout: 30000,
  retries: 0,
  use: { trace: 'on-first-retry' },
  projects: [{ name: 'electron', testMatch: '**/*.spec.ts' }],
});
```

### Electron Launch Fixture

```typescript
// tests/e2e/fixtures/electron-app.ts
import { test as base, type ElectronApplication, type Page } from '@playwright/test';
import { _electron as electron } from 'playwright';
import path from 'path';

type ElectronFixtures = {
  electronApp: ElectronApplication;
  mainWindow: Page;
};

export const test = base.extend<ElectronFixtures>({
  electronApp: async ({}, use) => {
    const electronApp = await electron.launch({
      args: [path.join(__dirname, '../../../electron/main.js')],
      env: { ...process.env, NODE_ENV: 'test' },
    });
    await use(electronApp);
    await electronApp.close();
  },
  mainWindow: async ({ electronApp }, use) => {
    const window = await electronApp.firstWindow();
    await window.waitForLoadState('domcontentloaded');
    await use(window);
  },
});

export { expect } from '@playwright/test';
```

### Page Object Model

```typescript
// tests/e2e/page-objects/SettingsPage.ts
import { type Page, type Locator } from '@playwright/test';

export class SettingsPage {
  readonly page: Page;
  readonly apiKeyInput: Locator;
  readonly saveButton: Locator;
  readonly successMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.apiKeyInput = page.locator('[data-testid="api-key-input"]');
    this.saveButton = page.locator('[data-testid="save-settings-btn"]');
    this.successMessage = page.locator('[data-testid="settings-saved-msg"]');
  }

  async navigate() {
    await this.page.click('[data-testid="nav-settings"]');
    await this.page.waitForSelector('[data-testid="settings-page"]');
  }
}
```

### Main Process Evaluation

```typescript
test('app should have correct title', async ({ electronApp, mainWindow }) => {
  const appName = await electronApp.evaluate(async ({ app }) => app.getName());
  expect(appName).toBe('Drum Learning App');
});
```

### Notes for This Project
- YouTube iframes load in real Electron window in e2e; use `page.route()` to intercept API calls if needed
- MIDI: mock Web MIDI API at page level since hardware may not be available in CI
- No DOM mocking, no outcome mocking per project requirements

---

## 4. IPC Best Practices

### Secure Preload Pattern

```typescript
// electron/preload.ts
import { contextBridge, ipcRenderer } from 'electron';

// NEVER expose ipcRenderer directly
contextBridge.exposeInMainWorld('electronAPI', {
  getSettings: () => ipcRenderer.invoke('settings:get'),
  saveSettings: (settings: unknown) => ipcRenderer.invoke('settings:save', settings),
  searchYouTube: (query: string) => ipcRenderer.invoke('youtube:search', query),
  generateLesson: (prompt: string) => ipcRenderer.invoke('lesson:generate', prompt),
  onLessonChunk: (callback: (chunk: string) => void) => {
    const handler = (_event: unknown, chunk: string) => callback(chunk);
    ipcRenderer.on('lesson:chunk', handler);
    return () => ipcRenderer.removeListener('lesson:chunk', handler);
  },
  listMidiDevices: () => ipcRenderer.invoke('midi:list-devices'),
  savePracticeSession: (session: unknown) => ipcRenderer.invoke('practice:save', session),
  getPracticeHistory: () => ipcRenderer.invoke('practice:get-history'),
});
```

### Type-Safe Renderer API

```typescript
// src/types/electron-api.d.ts
export interface ElectronAPI {
  getSettings: () => Promise<AppSettings>;
  saveSettings: (settings: AppSettings) => Promise<{ success: boolean }>;
  searchYouTube: (query: string) => Promise<YouTubeSearchResult[]>;
  generateLesson: (prompt: string) => Promise<void>;
  onLessonChunk: (callback: (chunk: string) => void) => () => void;
  listMidiDevices: () => Promise<MidiDevice[]>;
  savePracticeSession: (session: PracticeSession) => Promise<void>;
  getPracticeHistory: () => Promise<PracticeSession[]>;
}

declare global {
  interface Window { electronAPI: ElectronAPI; }
}
```

### IPC Pattern Summary

| Pattern | Use Case | Method |
|---------|----------|--------|
| Renderer → Main (req/resp) | Fetching/saving data | `invoke` / `handle` |
| Main → Renderer (push) | Streaming LLM, MIDI events | `webContents.send` / `ipcRenderer.on` |
| Fire-and-forget | Logging, analytics | `send` / `on` (rarely needed) |

**Rules:**
- Always use `invoke`/`handle` for request-response
- Never expose `ipcRenderer` directly
- Validate data on main process side
- Channel naming: `domain:action` (e.g., `settings:save`)

---

## 5. Electron Security

### BrowserWindow Configuration

```typescript
const mainWindow = new BrowserWindow({
  width: 1280,
  height: 800,
  webPreferences: {
    preload: path.join(__dirname, 'preload.js'),
    contextIsolation: true,
    nodeIntegration: false,
    sandbox: true,
    webSecurity: true,
    allowRunningInsecureContent: false,
  },
});
```

### CSP for YouTube Iframes + Azure OpenAI

```typescript
session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
  callback({
    responseHeaders: {
      ...details.responseHeaders,
      'Content-Security-Policy': [
        [
          "default-src 'self'",
          "script-src 'self' https://www.youtube.com https://s.ytimg.com",
          "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
          "font-src 'self' https://fonts.gstatic.com https://ka-f.fontawesome.com",
          "img-src 'self' data: https://i.ytimg.com https://img.youtube.com",
          "frame-src https://www.youtube.com https://www.youtube-nocookie.com",
          "connect-src 'self' https://*.cognitiveservices.azure.com https://*.openai.azure.com https://www.googleapis.com",
          "media-src 'self'",
          "object-src 'none'",
          "base-uri 'self'",
        ].join('; ')
      ],
    },
  });
});
```

### Additional Security

```typescript
// Prevent new windows
mainWindow.webContents.setWindowOpenHandler(({ url }) => {
  if (url.startsWith('https://www.youtube.com')) shell.openExternal(url);
  return { action: 'deny' };
});

// Prevent navigation to untrusted origins
mainWindow.webContents.on('will-navigate', (event, navigationUrl) => {
  const allowed = ['http://localhost', 'file://'];
  if (!allowed.some(origin => navigationUrl.startsWith(origin))) {
    event.preventDefault();
  }
});
```

### Security Checklist

| Setting | Value | Reason |
|---------|-------|--------|
| `contextIsolation` | `true` | Isolates preload from renderer |
| `nodeIntegration` | `false` | No Node.js in renderer |
| `sandbox` | `true` | Further sandboxes renderer |
| `webSecurity` | `true` | Enforces same-origin |
| CSP `frame-src` | `youtube.com` | Allows embeds |
| CSP `connect-src` | Azure endpoints | Allows LLM calls |
| CSP `object-src` | `'none'` | Blocks plugins |

---

## 6. Build Tools

### electron-builder vs electron-forge

| Aspect | electron-builder | electron-forge |
|--------|-----------------|----------------|
| Maturity | Older, very stable | Official Electron team |
| Bundler | Agnostic | First-class Vite plugin |
| Config | `electron-builder.yml` | `forge.config.ts` |
| Auto-update | Built-in `electron-updater` | Via `electron-updater` |

### Vite as Bundler

**Option A: `electron-vite`** — unified build for main, preload, and renderer:

```typescript
// electron.vite.config.ts
import { defineConfig, externalizeDepsPlugin } from 'electron-vite';

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()],
    build: { outDir: 'dist-electron/main' },
  },
  preload: {
    plugins: [externalizeDepsPlugin()],
    build: { outDir: 'dist-electron/preload' },
  },
  renderer: {
    root: 'src',
    build: { outDir: 'dist-electron/renderer' },
  },
});
```

### Package.json Scripts

```json
{
  "scripts": {
    "dev": "electron-vite dev",
    "build": "electron-vite build",
    "test:unit": "vitest run",
    "test:unit:watch": "vitest",
    "test:e2e": "npx playwright test",
    "test": "vitest run && npx playwright test",
    "package": "electron-builder --config electron-builder.yml",
    "lint": "eslint electron/ src/ tests/"
  }
}
```

---

## 7. State Management / Persistence

### `electron-store` (Settings, preferences, API keys)

```typescript
import Store from 'electron-store';

interface AppSchema {
  settings: {
    azureOpenAI: { endpoint: string; apiKey: string; deployment: string; model: string };
    googleApiKey: string;
    theme: 'dark' | 'light';
  };
  practiceHistory: PracticeSession[];
}

const store = new Store<AppSchema>({
  schema: {
    settings: {
      type: 'object',
      default: {
        azureOpenAI: { endpoint: '', apiKey: '', deployment: '', model: '' },
        googleApiKey: '',
        theme: 'dark',
      },
    },
    practiceHistory: { type: 'array', default: [] },
  },
  encryptionKey: 'optional-encryption-for-api-keys',
});
```

### Local JSON Files (Curated content)

For rudiment lists, video playlists, lesson templates — ships with app, user-modifiable.

### SQLite via `better-sqlite3` (Complex queryable data)

For practice history with accuracy tracking, MIDI event logs. Requires `electron-rebuild`.

### Recommendation

| Data Type | Storage |
|-----------|---------|
| User settings (API keys, theme) | `electron-store` |
| Curated video/rudiment lists | Local JSON files |
| Practice session history | `electron-store` initially → SQLite if complex |
| MIDI event logs | SQLite |
| LLM conversation history | `electron-store` or JSON per conversation |

---

## 8. TDD-First Development Flow

For each feature:

1. **Define IPC contract** in shared types (channel names, payloads)
2. **Write Vitest unit tests** for main-process handler logic (pure functions, mocked deps)
3. **Implement handler** to pass unit tests
4. **Write Vitest unit tests** for renderer logic (mock `window.electronAPI`)
5. **Implement renderer logic** to pass those tests
6. **Write Playwright e2e tests** (page objects, real Electron app)
7. **Build the UI** to pass e2e tests
8. **Run full suite** (`vitest run && npx playwright test`) before committing
