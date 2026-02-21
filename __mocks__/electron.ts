import { vi } from 'vitest';

export const app = {
  getPath: vi.fn().mockReturnValue('/mock/path'),
  getVersion: vi.fn().mockReturnValue('0.1.0'),
  whenReady: vi.fn().mockResolvedValue(undefined),
  on: vi.fn(),
  quit: vi.fn(),
};

export const BrowserWindow = vi.fn().mockImplementation(() => ({
  loadURL: vi.fn(),
  loadFile: vi.fn(),
  webContents: {
    send: vi.fn(),
    on: vi.fn(),
    openDevTools: vi.fn(),
    setWindowOpenHandler: vi.fn(),
  },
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

export const session = {
  defaultSession: {
    webRequest: {
      onHeadersReceived: vi.fn(),
    },
    setPermissionRequestHandler: vi.fn(),
    setPermissionCheckHandler: vi.fn(),
  },
};

export const shell = {
  openExternal: vi.fn(),
};
