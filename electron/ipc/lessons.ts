/**
 * Lesson IPC Handlers — Handle conversation CRUD and AI chat.
 */

import { ipcMain, type BrowserWindow } from 'electron';
import { IPC_CHANNELS } from '../../src/types/ipc-channels';
import { getConversations, getConversation, saveConversation, deleteConversation } from '../services/lesson-store';
import { chatCompletion } from '../services/ai-client';
import { getSettings } from '../services/store';
import type { Conversation, ChatMessage } from '../../src/types/lesson';

export function registerLessonHandlers(mainWindow: BrowserWindow): void {
  ipcMain.handle(IPC_CHANNELS.CONVERSATIONS_LIST, () => {
    return getConversations();
  });

  ipcMain.handle(IPC_CHANNELS.CONVERSATIONS_GET, (_event, id: string) => {
    return getConversation(id);
  });

  ipcMain.handle(IPC_CHANNELS.CONVERSATIONS_SAVE, (_event, conversation: Conversation) => {
    return saveConversation(conversation);
  });

  ipcMain.handle(IPC_CHANNELS.CONVERSATIONS_DELETE, (_event, id: string) => {
    return deleteConversation(id);
  });

  ipcMain.handle(IPC_CHANNELS.LESSON_GENERATE, async (_event, messages: ChatMessage[]) => {
    const settings = getSettings();

    return new Promise<{ response: string; error?: string }>((resolve) => {
      chatCompletion(messages, settings, {
        onToken: (token) => {
          // Send streaming tokens to renderer
          mainWindow.webContents.send(IPC_CHANNELS.LESSON_CHUNK, token);
        },
        onDone: (fullResponse) => {
          resolve({ response: fullResponse });
        },
        onError: (error) => {
          resolve({ response: '', error });
        },
      });
    });
  });
}
