import { app, BrowserWindow, ipcMain, session, shell } from 'electron';
import path from 'path';
import { registerAllIpcHandlers } from './ipc/index';
import { runMigrations } from './services/store';

app.name = 'drum-learning-app';

let mainWindow: BrowserWindow | null = null;

function createWindow(): void {
  const iconPath = path.join(__dirname, '../../resources/icon.svg');

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 768,
    title: 'DrumFlow',
    icon: iconPath,
    frame: false,
    titleBarStyle: 'hidden',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, '../preload/preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
    },
  });

  mainWindow.setMenuBarVisibility(false);

  // Set CSP headers
  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [
          [
            "default-src 'self'",
            "script-src 'self' https://www.youtube.com https://s.ytimg.com",
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com",
            "font-src 'self' https://fonts.gstatic.com https://cdnjs.cloudflare.com",
            "img-src 'self' data: https://i.ytimg.com https://img.youtube.com",
            "frame-src https://www.youtube.com https://www.youtube-nocookie.com",
            "connect-src 'self' https://*.cognitiveservices.azure.com https://*.openai.azure.com https://www.googleapis.com",
            "media-src 'self'",
            "object-src 'none'",
            "base-uri 'self'",
          ].join('; '),
        ],
      },
    });
  });

  // Auto-grant MIDI and media permissions
  session.defaultSession.setPermissionRequestHandler(
    (_webContents, permission, callback) => {
      const allowed = ['midi', 'midiSysex', 'media'];
      callback(allowed.includes(permission));
    },
  );

  session.defaultSession.setPermissionCheckHandler(
    (_webContents, permission) => {
      return permission === 'midi' || permission === 'midiSysex';
    },
  );

  // Prevent new window creation
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://www.youtube.com')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  // Prevent navigation to untrusted origins
  mainWindow.webContents.on('will-navigate', (event, navigationUrl) => {
    const allowedOrigins = ['http://localhost', 'file://'];
    if (!allowedOrigins.some((origin) => navigationUrl.startsWith(origin))) {
      event.preventDefault();
    }
  });

  // Load the renderer
  if (process.env.ELECTRON_RENDERER_URL) {
    mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  // Open dev tools in development
  if (process.env.NODE_ENV === 'development') {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// App version IPC
ipcMain.handle('app:get-version', () => {
  return app.getVersion();
});

// Window control IPC
ipcMain.on('window:minimize', (event) => {
  BrowserWindow.fromWebContents(event.sender)?.minimize();
});

ipcMain.on('window:maximize', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win) {
    win.isMaximized() ? win.unmaximize() : win.maximize();
  }
});

ipcMain.on('window:close', (event) => {
  BrowserWindow.fromWebContents(event.sender)?.close();
});

app.whenReady().then(() => {
  runMigrations();
  createWindow();
  registerAllIpcHandlers(mainWindow!);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
