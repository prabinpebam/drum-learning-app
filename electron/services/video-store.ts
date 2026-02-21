/**
 * Video Store — Persists video playlist using electron-store.
 */

import Store from 'electron-store';
import type { VideoEntry, VideoPlaylist } from '../../src/types/video';

const storeOptions: Record<string, unknown> = {
  name: 'drum-learning-app-videos',
  defaults: {
    playlist: [] as VideoEntry[],
  },
};

if (process.env.DRUMFLOW_TEST_DATA_DIR) {
  storeOptions.cwd = process.env.DRUMFLOW_TEST_DATA_DIR;
}

const store = new Store(storeOptions);

export function getVideoPlaylist(): VideoEntry[] {
  return store.get('playlist', []) as VideoEntry[];
}

export function saveVideoPlaylist(videos: VideoEntry[]): { success: boolean } {
  store.set('playlist', videos);
  return { success: true };
}

export function addVideo(video: VideoEntry): { success: boolean } {
  const playlist = getVideoPlaylist();

  // Check for duplicates
  if (playlist.some((v) => v.youtubeId === video.youtubeId)) {
    return { success: false };
  }

  playlist.push(video);
  store.set('playlist', playlist);
  return { success: true };
}

export function removeVideo(videoId: string): { success: boolean } {
  const playlist = getVideoPlaylist();
  const filtered = playlist.filter((v) => v.id !== videoId);
  store.set('playlist', filtered);
  return { success: true };
}

export function updateVideo(videoId: string, updates: Partial<VideoEntry>): { success: boolean } {
  const playlist = getVideoPlaylist();
  const index = playlist.findIndex((v) => v.id === videoId);
  if (index === -1) return { success: false };

  playlist[index] = { ...playlist[index], ...updates, id: videoId };
  store.set('playlist', playlist);
  return { success: true };
}
