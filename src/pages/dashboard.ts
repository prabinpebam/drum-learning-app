/**
 * Dashboard Page — Home screen with stats, recent sessions, and quick start.
 */

import type { PracticeStats, PracticeSession } from '../types/practice';
import { drumSvg, renderEmptyState } from '../components/empty-states';

export function renderDashboardPage(container: HTMLElement): void {
  container.innerHTML = `
    <div class="dashboard" data-testid="page-dashboard">
      <!-- Stats Cards -->
      <div class="dashboard__stats" id="dashboard-stats">
        <div class="dashboard__stat-card">
          <span class="dashboard__stat-value" id="stat-sessions">—</span>
          <span class="dashboard__stat-label">Sessions</span>
        </div>
        <div class="dashboard__stat-card">
          <span class="dashboard__stat-value" id="stat-time">—</span>
          <span class="dashboard__stat-label">Practice Time</span>
        </div>
        <div class="dashboard__stat-card">
          <span class="dashboard__stat-value" id="stat-rudiments">—</span>
          <span class="dashboard__stat-label">Rudiments</span>
        </div>
        <div class="dashboard__stat-card">
          <span class="dashboard__stat-value" id="stat-streak">—</span>
          <span class="dashboard__stat-label">Day Streak</span>
        </div>
      </div>

      <div class="dashboard__content">
        <!-- Quick Start -->
        <section class="card dashboard__section">
          <h2 class="dashboard__section-title">
            <i class="fas fa-play-circle"></i> Quick Start
          </h2>
          <div class="dashboard__quick-actions">
            <button class="btn btn--primary dashboard__quick-btn" data-action="rudiments">
              <i class="fas fa-drum"></i> Practice Rudiments
            </button>
            <button class="btn btn--secondary dashboard__quick-btn" data-action="free-play">
              <i class="fas fa-circle-play"></i> Free Play
            </button>
            <button class="btn btn--secondary dashboard__quick-btn" data-action="lessons">
              <i class="fas fa-graduation-cap"></i> AI Lessons
            </button>
          </div>
        </section>

        <!-- Practice Heat Map -->
        <section class="card dashboard__section">
          <h2 class="dashboard__section-title">
            <i class="fas fa-calendar-check"></i> Practice Calendar
          </h2>
          <div id="practice-heatmap" class="dashboard__heatmap"></div>
        </section>

        <!-- Recent Sessions -->
        <section class="card dashboard__section">
          <h2 class="dashboard__section-title">
            <i class="fas fa-history"></i> Recent Sessions
          </h2>
          <div id="recent-sessions" class="dashboard__sessions">
            <p class="dashboard__empty">No practice sessions yet. Start practicing!</p>
          </div>
        </section>
      </div>
    </div>
  `;

  initDashboard();
}

async function initDashboard(): Promise<void> {
  const stats = await window.electronAPI.getPracticeStats();
  const sessions = await window.electronAPI.getPracticeHistory(5);

  renderStats(stats);
  renderRecentSessions(sessions);
  renderHeatMap(stats.practiceDays);

  // Quick action buttons
  document.querySelectorAll('.dashboard__quick-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = (btn as HTMLElement).dataset.action;
      if (action) window.location.hash = action;
    });
  });
}

function renderStats(stats: PracticeStats): void {
  const sessionsEl = document.getElementById('stat-sessions');
  const timeEl = document.getElementById('stat-time');
  const rudimentsEl = document.getElementById('stat-rudiments');
  const streakEl = document.getElementById('stat-streak');

  if (sessionsEl) sessionsEl.textContent = String(stats.totalSessions);
  if (timeEl) timeEl.textContent = formatDuration(stats.totalPracticeMs);
  if (rudimentsEl) rudimentsEl.textContent = String(stats.rudimentsPracticed);
  if (streakEl) streakEl.textContent = String(stats.currentStreak);
}

function renderRecentSessions(sessions: PracticeSession[]): void {
  const container = document.getElementById('recent-sessions');
  if (!container) return;

  if (sessions.length === 0) {
    container.innerHTML = renderEmptyState({
      svg: drumSvg(),
      title: 'No sessions yet',
      description: 'Start a practice session to see your recent activity here.',
      actionLabel: 'Practice Rudiments',
      actionId: 'empty-start-practice',
    });
    document.getElementById('empty-start-practice')?.addEventListener('click', () => {
      window.location.hash = 'rudiments';
    });
    return;
  }

  container.innerHTML = sessions
    .map(
      (s) => `
    <div class="dashboard__session-row">
      <span class="dashboard__session-name">${s.rudimentName}</span>
      <span class="dashboard__session-bpm">${s.bpm} BPM</span>
      <span class="dashboard__session-accuracy">${Math.round(s.accuracy)}%</span>
      <span class="dashboard__session-date">${formatDate(s.date)}</span>
    </div>
  `
    )
    .join('');
}

function renderHeatMap(practiceDays: string[]): void {
  const container = document.getElementById('practice-heatmap');
  if (!container) return;

  const daySet = new Set(practiceDays);
  const today = new Date();
  const cells: string[] = [];

  // Show last 12 weeks (84 days)
  for (let i = 83; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().slice(0, 10);
    const practiced = daySet.has(dateStr);

    cells.push(
      `<div class="dashboard__heatmap-cell ${practiced ? 'dashboard__heatmap-cell--active' : ''}"
        title="${dateStr}${practiced ? ' (practiced)' : ''}"></div>`
    );
  }

  container.innerHTML = `<div class="dashboard__heatmap-grid">${cells.join('')}</div>`;
}

function formatDuration(ms: number): string {
  const minutes = Math.floor(ms / 60000);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}h ${remainingMinutes}m`;
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}
