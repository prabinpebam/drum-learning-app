/**
 * Videos Page — Browse, add, and play YouTube drum videos.
 */

import type { VideoEntry, YouTubeSearchResult } from '../types/video';
import { videoSvg, renderEmptyState } from '../components/empty-states';

let currentTab: 'playlist' | 'search' = 'playlist';
let playlist: VideoEntry[] = [];
let searchResults: YouTubeSearchResult[] = [];
let searchError = '';

export function renderVideosPage(container: HTMLElement): void {
  container.innerHTML = `
    <div class="videos" data-testid="page-videos">
      <!-- Tabs -->
      <div class="videos__tabs">
        <button class="videos__tab videos__tab--active" data-tab="playlist">
          <i class="fas fa-list"></i> My Playlist
        </button>
        <button class="videos__tab" data-tab="search">
          <i class="fas fa-search"></i> Search YouTube
        </button>
      </div>

      <!-- Add by URL -->
      <div class="videos__add-url">
        <input id="video-url-input" class="input" type="text"
          placeholder="Paste YouTube URL to add..." />
        <button class="btn btn--primary" id="add-url-btn">
          <i class="fas fa-plus"></i> Add
        </button>
      </div>

      <!-- Tab Content -->
      <div id="videos-content" class="videos__content"></div>
    </div>
  `;

  setupTabs(container);
  setupAddUrl();
  loadPlaylist();
}

function setupTabs(container: HTMLElement): void {
  container.querySelectorAll('.videos__tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      currentTab = (tab as HTMLElement).dataset.tab as 'playlist' | 'search';
      container.querySelectorAll('.videos__tab').forEach((t) =>
        t.classList.remove('videos__tab--active'),
      );
      tab.classList.add('videos__tab--active');
      renderContent();
    });
  });
}

function setupAddUrl(): void {
  document.getElementById('add-url-btn')?.addEventListener('click', async () => {
    const input = document.getElementById('video-url-input') as HTMLInputElement;
    if (!input) return;

    const url = input.value.trim();
    if (!url) return;

    const youtubeId = extractYouTubeId(url);
    if (!youtubeId) {
      alert('Invalid YouTube URL');
      return;
    }

    const video: VideoEntry = {
      id: `vid-${Date.now()}`,
      youtubeId,
      title: `YouTube Video (${youtubeId})`,
      channelName: '',
      thumbnailUrl: `https://img.youtube.com/vi/${youtubeId}/mqdefault.jpg`,
      tags: [],
      addedAt: new Date().toISOString(),
    };

    const result = await window.electronAPI.addVideo(video);
    if (result.success) {
      input.value = '';
      await loadPlaylist();
    }
  });
}

async function loadPlaylist(): Promise<void> {
  playlist = await window.electronAPI.getVideoPlaylist();
  if (currentTab === 'playlist') renderContent();
}

function renderContent(): void {
  const content = document.getElementById('videos-content');
  if (!content) return;

  if (currentTab === 'playlist') {
    renderPlaylist(content);
  } else {
    renderSearch(content);
  }
}

function renderPlaylist(container: HTMLElement): void {
  if (playlist.length === 0) {
    container.innerHTML = renderEmptyState({
      svg: videoSvg(),
      title: 'No videos in your playlist',
      description: 'Add videos by pasting a YouTube URL above or search for videos.',
    });
    return;
  }

  container.innerHTML = `
    <div class="videos__grid">
      ${playlist.map((v) => renderVideoCard(v, true)).join('')}
    </div>
  `;

  // Wire up card actions
  container.querySelectorAll('[data-action="play"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const youtubeId = (btn as HTMLElement).dataset.youtubeId;
      if (youtubeId) showPlayer(container, youtubeId);
    });
  });

  container.querySelectorAll('[data-action="remove"]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const videoId = (btn as HTMLElement).dataset.videoId;
      if (videoId) {
        await window.electronAPI.removeVideo(videoId);
        await loadPlaylist();
      }
    });
  });
}

function renderSearch(container: HTMLElement): void {
  container.innerHTML = `
    <div class="videos__search-area">
      <div class="videos__search-bar">
        <input id="youtube-search-input" class="input" type="text"
          placeholder="Search for drum videos..." />
        <button class="btn btn--primary" id="youtube-search-btn">
          <i class="fas fa-search"></i> Search
        </button>
      </div>
      ${searchError ? `<p class="videos__error">${searchError}</p>` : ''}
      <div id="search-results" class="videos__grid">
        ${searchResults.length > 0
          ? searchResults.map((r) => renderSearchResultCard(r)).join('')
          : '<p class="videos__empty-hint">Enter a search query to find drum videos on YouTube.</p>'
        }
      </div>
    </div>
  `;

  document.getElementById('youtube-search-btn')?.addEventListener('click', handleSearch);
  document.getElementById('youtube-search-input')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleSearch();
  });

  // Wire up "add" buttons for search results
  container.querySelectorAll('[data-action="add-from-search"]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const index = parseInt((btn as HTMLElement).dataset.index || '-1', 10);
      if (index < 0 || index >= searchResults.length) return;

      const result = searchResults[index];
      const video: VideoEntry = {
        id: `vid-${Date.now()}`,
        youtubeId: result.youtubeId,
        title: result.title,
        channelName: result.channelName,
        thumbnailUrl: result.thumbnailUrl,
        tags: [],
        addedAt: new Date().toISOString(),
      };

      const addResult = await window.electronAPI.addVideo(video);
      if (addResult.success) {
        (btn as HTMLElement).textContent = 'Added!';
        (btn as HTMLElement).classList.add('btn--disabled');
      }
    });
  });
}

async function handleSearch(): Promise<void> {
  const input = document.getElementById('youtube-search-input') as HTMLInputElement;
  if (!input || !input.value.trim()) return;

  const settings = await window.electronAPI.getSettings();
  const apiKey = settings.googleApi?.apiKey;

  if (!apiKey) {
    searchError = 'Google API key not configured. Go to Settings to add your API key.';
    searchResults = [];
    renderContent();
    return;
  }

  searchError = '';
  const response = await window.electronAPI.searchYouTube(input.value.trim(), apiKey);

  if (response.error) {
    searchError = response.error;
  }

  searchResults = response.results || [];
  renderContent();
}

function renderVideoCard(video: VideoEntry, showRemove: boolean): string {
  return `
    <div class="videos__card">
      <div class="videos__card-thumb" data-action="play" data-youtube-id="${video.youtubeId}">
        <img src="${video.thumbnailUrl}" alt="${video.title}" class="videos__card-img" />
        <div class="videos__card-play-overlay">
          <i class="fas fa-play-circle"></i>
        </div>
      </div>
      <div class="videos__card-info">
        <span class="videos__card-title">${video.title}</span>
        <span class="videos__card-channel">${video.channelName || ''}</span>
        <div class="videos__card-tags">
          ${video.tags.map((t) => `<span class="videos__card-tag">${t}</span>`).join('')}
        </div>
      </div>
      <div class="videos__card-actions">
        <button class="btn btn--ghost btn--sm" data-action="play" data-youtube-id="${video.youtubeId}">
          <i class="fas fa-play"></i>
        </button>
        ${showRemove ? `
          <button class="btn btn--ghost btn--sm" data-action="remove" data-video-id="${video.id}">
            <i class="fas fa-trash"></i>
          </button>
        ` : ''}
      </div>
    </div>
  `;
}

function renderSearchResultCard(result: YouTubeSearchResult, index?: number): string {
  const idx = searchResults.indexOf(result);
  return `
    <div class="videos__card">
      <div class="videos__card-thumb">
        <img src="${result.thumbnailUrl}" alt="${result.title}" class="videos__card-img" />
      </div>
      <div class="videos__card-info">
        <span class="videos__card-title">${result.title}</span>
        <span class="videos__card-channel">${result.channelName}</span>
      </div>
      <div class="videos__card-actions">
        <button class="btn btn--primary btn--sm" data-action="add-from-search" data-index="${idx}">
          <i class="fas fa-plus"></i> Add
        </button>
      </div>
    </div>
  `;
}

function showPlayer(container: HTMLElement, youtubeId: string): void {
  container.innerHTML = `
    <div class="videos__player">
      <div class="videos__player-header">
        <button class="btn btn--ghost" id="close-player">
          <i class="fas fa-arrow-left"></i> Back to Playlist
        </button>
      </div>
      <div class="videos__player-embed">
        <iframe
          width="100%"
          height="100%"
          src="https://www.youtube.com/embed/${youtubeId}?autoplay=1"
          frameborder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen
        ></iframe>
      </div>
    </div>
  `;

  document.getElementById('close-player')?.addEventListener('click', () => {
    renderContent();
  });

  // Update last watched
  const video = playlist.find((v) => v.youtubeId === youtubeId);
  if (video) {
    video.lastWatched = new Date().toISOString();
    window.electronAPI.saveVideoPlaylist(playlist);
  }
}

export function extractYouTubeId(url: string): string | null {
  // Handle various YouTube URL formats
  const patterns = [
    /(?:youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/v\/)([a-zA-Z0-9_-]{11})/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }

  // Check if it's just a video ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(url)) return url;

  return null;
}
