/**
 * Video IPC Handlers — Handle video playlist CRUD and YouTube search.
 */

import { ipcMain } from 'electron';
import { IPC_CHANNELS } from '../../src/types/ipc-channels';
import { getVideoPlaylist, saveVideoPlaylist, addVideo, removeVideo } from '../services/video-store';
import type { VideoEntry } from '../../src/types/video';

export function registerVideoHandlers(): void {
  ipcMain.handle(IPC_CHANNELS.VIDEOS_GET_PLAYLIST, () => {
    return getVideoPlaylist();
  });

  ipcMain.handle(IPC_CHANNELS.VIDEOS_SAVE_PLAYLIST, (_event, videos: VideoEntry[]) => {
    return saveVideoPlaylist(videos);
  });

  ipcMain.handle('videos:add', (_event, video: VideoEntry) => {
    return addVideo(video);
  });

  ipcMain.handle('videos:remove', (_event, videoId: string) => {
    return removeVideo(videoId);
  });

  ipcMain.handle(IPC_CHANNELS.YOUTUBE_SEARCH, async (_event, query: string, apiKey: string) => {
    // YouTube Data API v3 search
    if (!apiKey) {
      return { error: 'No API key configured', results: [] };
    }

    try {
      const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=10&q=${encodeURIComponent(query + ' drumming')}&key=${encodeURIComponent(apiKey)}`;
      const response = await fetch(url);

      if (!response.ok) {
        return { error: `YouTube API error: ${response.status}`, results: [] };
      }

      const data = await response.json();
      const results = (data.items || []).map((item: Record<string, Record<string, string>>) => ({
        youtubeId: item.id?.videoId || '',
        title: item.snippet?.title || '',
        channelName: item.snippet?.channelTitle || '',
        thumbnailUrl: item.snippet?.thumbnails?.medium?.url || item.snippet?.thumbnails?.default?.url || '',
        description: item.snippet?.description || '',
        publishedAt: item.snippet?.publishedAt || '',
      }));

      return { results };
    } catch (err) {
      return { error: `Search failed: ${(err as Error).message}`, results: [] };
    }
  });
}
