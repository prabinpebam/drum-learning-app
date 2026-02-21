/**
 * IPC Channel Definitions
 * Single source of truth for all IPC channel names.
 * Used by both main process handlers and preload bridge.
 */
export const IPC_CHANNELS = {
  // Settings
  SETTINGS_GET: 'settings:get',
  SETTINGS_SAVE: 'settings:save',

  // MIDI
  MIDI_LIST_DEVICES: 'midi:list-devices',

  // YouTube
  YOUTUBE_SEARCH: 'youtube:search',
  YOUTUBE_VIDEO_INFO: 'youtube:video-info',

  // Lesson Planning (LLM)
  LESSON_GENERATE: 'lesson:generate',
  LESSON_CHUNK: 'lesson:chunk',

  // Practice
  PRACTICE_SAVE_SESSION: 'practice:save-session',
  PRACTICE_GET_HISTORY: 'practice:get-history',
  PRACTICE_GET_RUDIMENT_PROGRESS: 'practice:get-rudiment-progress',
  PRACTICE_SAVE_RUDIMENT_PROGRESS: 'practice:save-rudiment-progress',

  // Videos
  VIDEOS_GET_PLAYLIST: 'videos:get-playlist',
  VIDEOS_SAVE_PLAYLIST: 'videos:save-playlist',

  // Conversations
  CONVERSATIONS_LIST: 'conversations:list',
  CONVERSATIONS_GET: 'conversations:get',
  CONVERSATIONS_SAVE: 'conversations:save',
  CONVERSATIONS_DELETE: 'conversations:delete',

  // Recordings
  RECORDINGS_SAVE: 'recordings:save',
  RECORDINGS_LIST: 'recordings:list',
  RECORDINGS_GET: 'recordings:get',

  // Data Export/Import
  DATA_EXPORT: 'data:export',
  DATA_IMPORT: 'data:import',

  // Window Controls
  WINDOW_MINIMIZE: 'window:minimize',
  WINDOW_MAXIMIZE: 'window:maximize',
  WINDOW_CLOSE: 'window:close',
} as const;

export type IpcChannelName = (typeof IPC_CHANNELS)[keyof typeof IPC_CHANNELS];
