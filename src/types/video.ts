/**
 * Video data types — shared between main and renderer.
 */

export interface VideoEntry {
  id: string;
  youtubeId: string;
  title: string;
  channelName: string;
  thumbnailUrl: string;
  duration?: string;
  tags: string[];
  addedAt: string;      // ISO 8601
  lastWatched?: string;  // ISO 8601
  notes?: string;
}

export interface VideoPlaylist {
  videos: VideoEntry[];
}

export interface YouTubeSearchResult {
  youtubeId: string;
  title: string;
  channelName: string;
  thumbnailUrl: string;
  description: string;
  publishedAt: string;
}
