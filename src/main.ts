import './styles/tokens.css';
import './styles/theme-dark.css';
import './styles/theme-light.css';
import './styles/theme-te-dark.css';
import './styles/theme-te-light.css';
import './styles/te-overrides.css';
import './styles/global.css';
import './styles/pages.css';
import './styles/components.css';
import { renderSettingsPage } from './pages/settings';
import { renderMidiSetupPage } from './pages/midi-setup';
import { renderRudimentsPage } from './pages/rudiments';
import { renderDashboardPage } from './pages/dashboard';
import { renderPracticePage } from './pages/practice';
import { renderProgressPage } from './pages/progress';
import { renderVideosPage } from './pages/videos';
import { renderLessonsPage } from './pages/lessons';
import { renderFreePlayPage } from './pages/free-play';
import { shortcutManager } from './services/keyboard-shortcuts';
import { toggleShortcutsOverlay } from './components/shortcuts-overlay';

/**
 * DrumFlow — Renderer Entry Point
 */

// --- Theme Management ---

function setTheme(theme: string): void {
  document.documentElement.setAttribute('data-theme', theme);
}

function getSystemTheme(): 'dark' | 'light' {
  return window.matchMedia('(prefers-color-scheme: light)').matches
    ? 'light'
    : 'dark';
}

async function initTheme(): Promise<void> {
  const settings = await window.electronAPI.getSettings();
  const themeSetting = settings.general.theme;

  if (themeSetting === 'system') {
    setTheme(getSystemTheme());
  } else {
    setTheme(themeSetting);
  }
}

function setupThemeToggle(): void {
  const toggle = document.getElementById('theme-toggle');
  if (!toggle) return;

  toggle.addEventListener('click', async () => {
    const current = document.documentElement.getAttribute('data-theme');
    const cycle = ['dark', 'light', 'te-dark', 'te-light'] as const;
    const idx = cycle.indexOf(current as typeof cycle[number]);
    const next = cycle[(idx + 1) % cycle.length];
    setTheme(next);

    const settings = await window.electronAPI.getSettings();
    settings.general.theme = next;
    await window.electronAPI.saveSettings(settings);
  });

  // Update toggle icon based on current theme
  updateThemeToggleIcon();
  const observer = new MutationObserver(() => updateThemeToggleIcon());
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
}

function updateThemeToggleIcon(): void {
  const toggle = document.getElementById('theme-toggle');
  if (!toggle) return;
  const theme = document.documentElement.getAttribute('data-theme');
  const isDark = theme === 'dark' || theme === 'te-dark';
  toggle.textContent = isDark ? '☀' : '☾';
  toggle.setAttribute(
    'aria-label',
    isDark ? 'Switch to light theme' : 'Switch to dark theme',
  );
}

// --- Navigation ---

interface NavItem {
  id: string;
  label: string;
  icon: string;
  children?: NavItem[];
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'home' },
  { id: 'lessons', label: 'Lessons', icon: 'graduation-cap' },
  {
    id: 'practice',
    label: 'Practice',
    icon: 'drum',
    children: [
      { id: 'rudiments', label: 'Rudiments', icon: 'list-check' },
      { id: 'songs', label: 'Songs', icon: 'music' },
      { id: 'free-play', label: 'Free Play', icon: 'circle-play' },
    ],
  },
  { id: 'videos', label: 'Videos', icon: 'video' },
  { id: 'progress', label: 'Progress', icon: 'chart-line' },
  { id: 'midi-setup', label: 'MIDI Setup', icon: 'plug' },
  { id: 'settings', label: 'Settings', icon: 'gear' },
];

let currentPage = 'dashboard';

function renderNav(): void {
  const nav = document.getElementById('sidebar-nav');
  if (!nav) return;

  nav.innerHTML = '';

  function renderItem(item: NavItem, isChild = false): HTMLLIElement {
    const li = document.createElement('li');
    li.className = `sidebar__item${isChild ? ' sidebar__item--child' : ''}`;

    const button = document.createElement('button');
    button.className = 'sidebar__link';
    button.dataset.page = item.id;
    const isActive = item.id === currentPage || (item.id === 'rudiments' && currentPage.startsWith('practice/'));
    if (isActive) {
      button.classList.add('sidebar__link--active');
      button.setAttribute('aria-current', 'page');
    }
    button.innerHTML = `<span class="sidebar__icon"><i class="fas fa-${item.icon}"></i></span><span class="sidebar__label">${item.label}</span>`;
    button.addEventListener('click', () => navigateTo(item.id));

    li.appendChild(button);

    if (item.children) {
      const ul = document.createElement('ul');
      ul.className = 'sidebar__subnav';
      item.children.forEach((child) => {
        ul.appendChild(renderItem(child, true));
      });
      li.appendChild(ul);
    }

    return li;
  }

  NAV_ITEMS.forEach((item) => {
    nav.appendChild(renderItem(item));
  });
}

function navigateTo(pageId: string): void {
  // Handle practice/{rudimentId} routes
  if (pageId.startsWith('practice/')) {
    const rudimentId = pageId.slice('practice/'.length);
    currentPage = pageId; // track full practice route for hashchange comparison
    renderNav();
    const content = document.getElementById('page-content');
    const title = document.getElementById('page-title');
    if (content && title) {
      title.textContent = 'Practice';
      content.innerHTML = '';
      renderPracticePage(content, rudimentId);
    }
    window.location.hash = pageId;
    return;
  }

  currentPage = pageId;
  renderNav();
  renderPage(pageId);
  window.location.hash = pageId;
}

// Page renderers map — pages with custom renderers
const pageRenderers: Record<string, (container: HTMLElement) => void> = {
  dashboard: renderDashboardPage,
  settings: renderSettingsPage,
  'midi-setup': renderMidiSetupPage,
  rudiments: renderRudimentsPage,
  progress: renderProgressPage,
  videos: renderVideosPage,
  lessons: renderLessonsPage,
  'free-play': renderFreePlayPage,
};

const pageTitles: Record<string, string> = {
  dashboard: 'Dashboard',
  lessons: 'Lesson Planner',
  practice: 'Practice',
  rudiments: 'Rudiments',
  songs: 'Songs',
  'free-play': 'Free Play',
  videos: 'Videos',
  progress: 'Progress',
  'midi-setup': 'MIDI Setup',
  settings: 'Settings',
};

function renderPage(pageId: string): void {
  const content = document.getElementById('page-content');
  const title = document.getElementById('page-title');
  if (!content || !title) return;

  title.textContent = pageTitles[pageId] || pageId;

  // Use custom renderer if available, otherwise placeholder
  const renderer = pageRenderers[pageId];
  if (renderer) {
    content.innerHTML = '';
    renderer(content);
  } else {
    content.innerHTML = `
      <div class="placeholder-page" data-testid="page-${pageId}">
        <p class="placeholder-page__text">
          ${pageTitles[pageId] || pageId} page — coming soon
        </p>
      </div>
    `;
  }
}

// --- Init ---

function setupTitlebar(): void {
  document.getElementById('tb-minimize')?.addEventListener('click', () => {
    window.electronAPI.minimizeWindow();
  });
  document.getElementById('tb-maximize')?.addEventListener('click', () => {
    window.electronAPI.maximizeWindow();
  });
  document.getElementById('tb-close')?.addEventListener('click', () => {
    window.electronAPI.closeWindow();
  });
}

async function init(): Promise<void> {
  setupTitlebar();
  await initTheme();
  setupThemeToggle();

  // Check if onboarding is needed
  const settings = await window.electronAPI.getSettings();
  if (!settings.general.onboardingComplete) {
    const overlay = document.createElement('div');
    overlay.id = 'onboarding-overlay';
    overlay.className = 'onboarding-overlay';
    document.getElementById('app')?.appendChild(overlay);

    const { renderOnboarding } = await import('./pages/onboarding');
    renderOnboarding(overlay, () => {
      overlay.remove();
      setupPostOnboarding();
    });
    return; // Don't render nav/pages yet
  }

  setupPostOnboarding();
}

function setupPostOnboarding(): void {
  renderNav();

  // Navigate to page from hash or default
  const hash = window.location.hash.slice(1);
  if (hash && (
    hash.startsWith('practice/') ||
    NAV_ITEMS.some((item) => item.id === hash || item.children?.some((c) => c.id === hash))
  )) {
    navigateTo(hash);
  } else {
    navigateTo('dashboard');
  }

  window.addEventListener('hashchange', () => {
    const newHash = window.location.hash.slice(1);
    if (newHash !== currentPage) {
      navigateTo(newHash);
    }
  });

  // Register keyboard shortcuts
  shortcutManager.register({ key: '1', description: 'Go to Dashboard', action: () => navigateTo('dashboard') });
  shortcutManager.register({ key: '2', description: 'Go to Lessons', action: () => navigateTo('lessons') });
  shortcutManager.register({ key: '3', description: 'Go to Rudiments', action: () => navigateTo('rudiments') });
  shortcutManager.register({ key: '4', description: 'Go to Free Play', action: () => navigateTo('free-play') });
  shortcutManager.register({ key: '5', description: 'Go to Videos', action: () => navigateTo('videos') });
  shortcutManager.register({ key: '6', description: 'Go to Progress', action: () => navigateTo('progress') });
  shortcutManager.register({ key: '7', description: 'Go to MIDI Setup', action: () => navigateTo('midi-setup') });
  shortcutManager.register({ key: '8', description: 'Go to Settings', action: () => navigateTo('settings') });
  shortcutManager.register({
    key: '?',
    shift: true,
    description: 'Show keyboard shortcuts',
    action: () => toggleShortcutsOverlay(),
  });

  // Set up offline indicator
  setupOfflineIndicator();
}

// --- Offline Indicator ---

/** Pages that require internet connectivity. */
const ONLINE_REQUIRED_PAGES = new Set(['lessons', 'videos']);

function setupOfflineIndicator(): void {
  updateOfflineStatus();
  window.addEventListener('online', updateOfflineStatus);
  window.addEventListener('offline', updateOfflineStatus);
}

function updateOfflineStatus(): void {
  const isOffline = !navigator.onLine;
  const sidebar = document.querySelector('.sidebar');
  if (!sidebar) return;

  // Manage offline banner
  let banner = sidebar.querySelector('.sidebar__offline');
  if (isOffline && !banner) {
    banner = document.createElement('div');
    banner.className = 'sidebar__offline';
    banner.innerHTML = '<i class="fas fa-wifi sidebar__offline-icon"></i><span>Offline</span>';
    const logo = sidebar.querySelector('.sidebar__logo');
    if (logo) {
      logo.after(banner);
    }
  } else if (!isOffline && banner) {
    banner.remove();
  }

  // Visually mark online-only nav items
  ONLINE_REQUIRED_PAGES.forEach((pageId) => {
    const link = sidebar.querySelector(`[data-page="${pageId}"]`);
    if (link) {
      link.classList.toggle('sidebar__link--disabled', isOffline);
    }
  });
}

init();
