import { describe, it, expect, vi } from 'vitest';

vi.mock('electron');

vi.mock('electron-store', () => {
  const backingStore: Record<string, unknown> = {};

  class MockStore {
    constructor(options?: { defaults?: Record<string, unknown> }) {
      if (options?.defaults) {
        for (const [key, value] of Object.entries(options.defaults)) {
          if (!(key in backingStore)) {
            backingStore[key] = value;
          }
        }
      }
    }

    get(key: string, defaultValue?: unknown): unknown {
      return key in backingStore ? backingStore[key] : defaultValue;
    }

    set(key: string, value: unknown): void {
      backingStore[key] = value;
    }

    delete(key: string): void {
      delete backingStore[key];
    }

    clear(): void {
      for (const k of Object.keys(backingStore)) {
        delete backingStore[k];
      }
    }

    has(key: string): boolean {
      return key in backingStore;
    }
  }

  return { default: MockStore };
});

import {
  getVideoPlaylist,
  saveVideoPlaylist,
  addVideo,
  removeVideo,
  updateVideo,
} from '../../../electron/services/video-store';
import type { VideoEntry } from '../../../src/types/video';

const mockVideo: VideoEntry = {
  id: 'vid-1',
  youtubeId: 'abc123',
  title: 'Drum Basics Tutorial',
  channelName: 'DrumChannel',
  thumbnailUrl: 'https://example.com/thumb.jpg',
  tags: ['beginner', 'tutorial'],
  addedAt: '2026-02-21T10:00:00.000Z',
};

describe('Video Store', () => {
  it('should return empty playlist initially', () => {
    const playlist = getVideoPlaylist();
    expect(playlist).toEqual([]);
  });

  it('should add a video', () => {
    const result = addVideo(mockVideo);
    expect(result.success).toBe(true);

    const playlist = getVideoPlaylist();
    expect(playlist.length).toBe(1);
    expect(playlist[0].youtubeId).toBe('abc123');
  });

  it('should prevent duplicate YouTube IDs', () => {
    const result = addVideo({ ...mockVideo, id: 'vid-2' });
    expect(result.success).toBe(false);
  });

  it('should remove a video', () => {
    removeVideo('vid-1');
    const playlist = getVideoPlaylist();
    expect(playlist.length).toBe(0);
  });

  it('should save and get full playlist', () => {
    const videos = [
      { ...mockVideo, id: 'v1', youtubeId: 'yt1' },
      { ...mockVideo, id: 'v2', youtubeId: 'yt2' },
    ];
    saveVideoPlaylist(videos);
    const playlist = getVideoPlaylist();
    expect(playlist.length).toBe(2);
  });

  it('should update a video', () => {
    const result = updateVideo('v1', { title: 'Updated Title', tags: ['advanced'] });
    expect(result.success).toBe(true);

    const playlist = getVideoPlaylist();
    const updated = playlist.find((v) => v.id === 'v1');
    expect(updated?.title).toBe('Updated Title');
    expect(updated?.tags).toEqual(['advanced']);
  });

  it('should fail to update non-existent video', () => {
    const result = updateVideo('non-existent', { title: 'Test' });
    expect(result.success).toBe(false);
  });
});
