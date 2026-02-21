/**
 * Data Transfer IPC — Export and import all app data as JSON.
 */

import { ipcMain, dialog, type BrowserWindow } from 'electron';
import { writeFile, readFile } from 'fs/promises';
import { IPC_CHANNELS } from '../../src/types/ipc-channels';
import { getSettings, saveSettings } from '../services/store';
import { getPracticeHistory, getAllRudimentProgress, savePracticeSession } from '../services/practice-store';
import { getVideoPlaylist, saveVideoPlaylist } from '../services/video-store';
import { getConversations, saveConversation } from '../services/lesson-store';

export interface ExportData {
  version: 1;
  exportedAt: string;
  settings: ReturnType<typeof getSettings>;
  practice: {
    sessions: ReturnType<typeof getPracticeHistory>;
    progress: ReturnType<typeof getAllRudimentProgress>;
  };
  videos: ReturnType<typeof getVideoPlaylist>;
  conversations: ReturnType<typeof getConversations>;
}

export function registerDataTransferHandlers(mainWindow: BrowserWindow): void {
  ipcMain.handle(IPC_CHANNELS.DATA_EXPORT, async () => {
    try {
      const result = await dialog.showSaveDialog(mainWindow, {
        title: 'Export DrumFlow Data',
        defaultPath: `drumflow-export-${new Date().toISOString().slice(0, 10)}.json`,
        filters: [{ name: 'JSON Files', extensions: ['json'] }],
      });

      if (result.canceled || !result.filePath) {
        return { success: false, canceled: true };
      }

      const exportData: ExportData = {
        version: 1,
        exportedAt: new Date().toISOString(),
        settings: getSettings(),
        practice: {
          sessions: getPracticeHistory(),
          progress: getAllRudimentProgress(),
        },
        videos: getVideoPlaylist(),
        conversations: getConversations(),
      };

      await writeFile(result.filePath, JSON.stringify(exportData, null, 2), 'utf-8');
      return { success: true, filePath: result.filePath };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  });

  ipcMain.handle(IPC_CHANNELS.DATA_IMPORT, async () => {
    try {
      const result = await dialog.showOpenDialog(mainWindow, {
        title: 'Import DrumFlow Data',
        filters: [{ name: 'JSON Files', extensions: ['json'] }],
        properties: ['openFile'],
      });

      if (result.canceled || result.filePaths.length === 0) {
        return { success: false, canceled: true };
      }

      const rawData = await readFile(result.filePaths[0], 'utf-8');
      const data = JSON.parse(rawData) as ExportData;

      // Validate export format
      if (!data.version || !data.exportedAt) {
        return { success: false, error: 'Invalid export file format' };
      }

      // Import settings
      if (data.settings) {
        saveSettings(data.settings);
      }

      // Import practice sessions
      if (data.practice?.sessions) {
        for (const session of data.practice.sessions) {
          savePracticeSession(session);
        }
      }

      // Import videos
      if (data.videos) {
        saveVideoPlaylist(data.videos);
      }

      // Import conversations
      if (data.conversations) {
        for (const conv of data.conversations) {
          saveConversation(conv);
        }
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  });
}
