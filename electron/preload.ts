import { contextBridge, ipcRenderer } from 'electron';
import { IPC_CHANNELS } from '../src/types/ipc-channels';
import type { UserSettings } from '../src/types/settings';
import type { PracticeSession, RudimentProgress, PracticeStats } from '../src/types/practice';
import type { VideoEntry, YouTubeSearchResult } from '../src/types/video';
import type { Conversation, ChatMessage } from '../src/types/lesson';

contextBridge.exposeInMainWorld('electronAPI', {
  // Settings
  getSettings: (): Promise<UserSettings> =>
    ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_GET),

  saveSettings: (settings: UserSettings): Promise<{ success: boolean }> =>
    ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_SAVE, settings),

  // Practice
  savePracticeSession: (session: PracticeSession): Promise<{ success: boolean }> =>
    ipcRenderer.invoke(IPC_CHANNELS.PRACTICE_SAVE_SESSION, session),

  getPracticeHistory: (limit?: number): Promise<PracticeSession[]> =>
    ipcRenderer.invoke(IPC_CHANNELS.PRACTICE_GET_HISTORY, limit),

  getRudimentProgress: (rudimentId: string): Promise<RudimentProgress | null> =>
    ipcRenderer.invoke(IPC_CHANNELS.PRACTICE_GET_RUDIMENT_PROGRESS, rudimentId),

  getAllRudimentProgress: (): Promise<Record<string, RudimentProgress>> =>
    ipcRenderer.invoke(IPC_CHANNELS.PRACTICE_GET_RUDIMENT_PROGRESS, '__all__'),

  getPracticeStats: (): Promise<PracticeStats> =>
    ipcRenderer.invoke('practice:get-stats'),

  // Videos
  getVideoPlaylist: (): Promise<VideoEntry[]> =>
    ipcRenderer.invoke(IPC_CHANNELS.VIDEOS_GET_PLAYLIST),

  saveVideoPlaylist: (videos: VideoEntry[]): Promise<{ success: boolean }> =>
    ipcRenderer.invoke(IPC_CHANNELS.VIDEOS_SAVE_PLAYLIST, videos),

  addVideo: (video: VideoEntry): Promise<{ success: boolean }> =>
    ipcRenderer.invoke('videos:add', video),

  removeVideo: (videoId: string): Promise<{ success: boolean }> =>
    ipcRenderer.invoke('videos:remove', videoId),

  searchYouTube: (query: string, apiKey: string): Promise<{ results: YouTubeSearchResult[]; error?: string }> =>
    ipcRenderer.invoke(IPC_CHANNELS.YOUTUBE_SEARCH, query, apiKey),

  // Conversations / Lessons
  getConversations: (): Promise<Conversation[]> =>
    ipcRenderer.invoke(IPC_CHANNELS.CONVERSATIONS_LIST),

  getConversation: (id: string): Promise<Conversation | null> =>
    ipcRenderer.invoke(IPC_CHANNELS.CONVERSATIONS_GET, id),

  saveConversation: (conversation: Conversation): Promise<{ success: boolean }> =>
    ipcRenderer.invoke(IPC_CHANNELS.CONVERSATIONS_SAVE, conversation),

  deleteConversation: (id: string): Promise<{ success: boolean }> =>
    ipcRenderer.invoke(IPC_CHANNELS.CONVERSATIONS_DELETE, id),

  generateLesson: (messages: ChatMessage[]): Promise<{ response: string; error?: string }> =>
    ipcRenderer.invoke(IPC_CHANNELS.LESSON_GENERATE, messages),

  onLessonChunk: (callback: (token: string) => void): (() => void) => {
    const handler = (_event: Electron.IpcRendererEvent, token: string) => callback(token);
    ipcRenderer.on(IPC_CHANNELS.LESSON_CHUNK, handler);
    return () => ipcRenderer.removeListener(IPC_CHANNELS.LESSON_CHUNK, handler);
  },

  // Data Export/Import
  exportData: (): Promise<{ success: boolean; canceled?: boolean; filePath?: string; error?: string }> =>
    ipcRenderer.invoke(IPC_CHANNELS.DATA_EXPORT),

  importData: (): Promise<{ success: boolean; canceled?: boolean; error?: string }> =>
    ipcRenderer.invoke(IPC_CHANNELS.DATA_IMPORT),

  // Platform
  getAppVersion: (): Promise<string> =>
    ipcRenderer.invoke('app:get-version'),

  // Window Controls
  minimizeWindow: (): void =>
    ipcRenderer.send(IPC_CHANNELS.WINDOW_MINIMIZE),
  maximizeWindow: (): void =>
    ipcRenderer.send(IPC_CHANNELS.WINDOW_MAXIMIZE),
  closeWindow: (): void =>
    ipcRenderer.send(IPC_CHANNELS.WINDOW_CLOSE),
});
