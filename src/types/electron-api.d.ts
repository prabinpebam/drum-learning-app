import type { UserSettings } from './settings';
import type { PracticeSession, RudimentProgress, PracticeStats } from './practice';
import type { VideoEntry, YouTubeSearchResult } from './video';
import type { Conversation, ChatMessage } from './lesson';

export interface ElectronAPI {
  // Settings
  getSettings: () => Promise<UserSettings>;
  saveSettings: (settings: UserSettings) => Promise<{ success: boolean }>;

  // Practice
  savePracticeSession: (session: PracticeSession) => Promise<{ success: boolean }>;
  getPracticeHistory: (limit?: number) => Promise<PracticeSession[]>;
  getRudimentProgress: (rudimentId: string) => Promise<RudimentProgress | null>;
  getAllRudimentProgress: () => Promise<Record<string, RudimentProgress>>;
  getPracticeStats: () => Promise<PracticeStats>;

  // Videos
  getVideoPlaylist: () => Promise<VideoEntry[]>;
  saveVideoPlaylist: (videos: VideoEntry[]) => Promise<{ success: boolean }>;
  addVideo: (video: VideoEntry) => Promise<{ success: boolean }>;
  removeVideo: (videoId: string) => Promise<{ success: boolean }>;
  searchYouTube: (query: string, apiKey: string) => Promise<{ results: YouTubeSearchResult[]; error?: string }>;

  // Conversations / Lessons
  getConversations: () => Promise<Conversation[]>;
  getConversation: (id: string) => Promise<Conversation | null>;
  saveConversation: (conversation: Conversation) => Promise<{ success: boolean }>;
  deleteConversation: (id: string) => Promise<{ success: boolean }>;
  generateLesson: (messages: ChatMessage[]) => Promise<{ response: string; error?: string }>;
  onLessonChunk: (callback: (token: string) => void) => () => void;

  // Data Export/Import
  exportData: () => Promise<{ success: boolean; canceled?: boolean; filePath?: string; error?: string }>;
  importData: () => Promise<{ success: boolean; canceled?: boolean; error?: string }>;

  // Platform info
  getAppVersion: () => Promise<string>;

  // Window Controls
  minimizeWindow: () => void;
  maximizeWindow: () => void;
  closeWindow: () => void;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
