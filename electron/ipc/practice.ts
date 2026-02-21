import { type IpcMain } from 'electron';
import { IPC_CHANNELS } from '../../src/types/ipc-channels';
import {
  savePracticeSession,
  getPracticeHistory,
  getRudimentProgress,
  getAllRudimentProgress,
  getPracticeStats,
} from '../services/practice-store';
import type { PracticeSession } from '../../src/types/practice';

export function registerPracticeHandlers(ipcMain: IpcMain): void {
  ipcMain.handle(IPC_CHANNELS.PRACTICE_SAVE_SESSION, (_event, session: PracticeSession) => {
    return savePracticeSession(session);
  });

  ipcMain.handle(IPC_CHANNELS.PRACTICE_GET_HISTORY, (_event, limit?: number) => {
    return getPracticeHistory(limit);
  });

  ipcMain.handle(IPC_CHANNELS.PRACTICE_GET_RUDIMENT_PROGRESS, (_event, rudimentId: string) => {
    if (rudimentId === '__all__') {
      return getAllRudimentProgress();
    }
    return getRudimentProgress(rudimentId);
  });

  // Reuse for stats
  ipcMain.handle('practice:get-stats', () => {
    return getPracticeStats();
  });
}
