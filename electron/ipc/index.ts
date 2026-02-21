import { ipcMain, type BrowserWindow } from 'electron';
import { registerSettingsHandlers } from './settings';
import { registerPracticeHandlers } from './practice';
import { registerVideoHandlers } from './videos';
import { registerLessonHandlers } from './lessons';
import { registerDataTransferHandlers } from './data-transfer';

export function registerAllIpcHandlers(mainWindow?: BrowserWindow): void {
  registerSettingsHandlers(ipcMain);
  registerPracticeHandlers(ipcMain);
  registerVideoHandlers();
  if (mainWindow) {
    registerLessonHandlers(mainWindow);
    registerDataTransferHandlers(mainWindow);
  }
}
