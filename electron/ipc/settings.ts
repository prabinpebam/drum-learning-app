import type { IpcMain } from 'electron';
import { IPC_CHANNELS } from '../../src/types/ipc-channels';
import { getSettings, saveSettings } from '../services/store';
import type { UserSettings } from '../../src/types/settings';

export function registerSettingsHandlers(ipcMain: IpcMain): void {
  ipcMain.handle(IPC_CHANNELS.SETTINGS_GET, () => {
    return getSettings();
  });

  ipcMain.handle(IPC_CHANNELS.SETTINGS_SAVE, (_event, settings: UserSettings) => {
    return saveSettings(settings);
  });
}
