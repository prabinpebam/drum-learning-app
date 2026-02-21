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
  renderHeatMap(stats.practiceByDay);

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

export function renderHeatMap(practiceByDay: Record<string, number>): void {
  const container = document.getElementById('practice-heatmap');
  if (!container) return;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = formatISODate(today);

  // Find start date: go back ~52 weeks from today, then rewind to nearest Sunday
  const start = new Date(today);
  start.setDate(start.getDate() - 52 * 7);
  start.setDate(start.getDate() - start.getDay()); // rewind to Sunday

  // Build month labels — check which month starts in each week column
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthLabels: { col: number; label: string }[] = [];
  let lastMonth = -1;
  const weekDate = new Date(start);
  for (let col = 0; col < 53; col++) {
    // Check each day in this week column for a new month
    for (let row = 0; row < 7; row++) {
      const d = new Date(weekDate);
      d.setDate(d.getDate() + row);
      if (d > today) break;
      if (d.getMonth() !== lastMonth) {
        lastMonth = d.getMonth();
        monthLabels.push({ col, label: monthNames[lastMonth] });
        break;
      }
    }
    weekDate.setDate(weekDate.getDate() + 7);
  }

  // Build grid cells (53 cols × 7 rows, column-first via CSS grid-auto-flow: column)
  const cells: string[] = [];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  for (let col = 0; col < 53; col++) {
    for (let row = 0; row < 7; row++) {
      const d = new Date(start);
      d.setDate(d.getDate() + col * 7 + row);
      const dateStr = formatISODate(d);

      if (d > today) {
        // Future date — empty placeholder
        cells.push('<div class="dashboard__heatmap-cell dashboard__heatmap-cell--empty"></div>');
        continue;
      }

      const durationMs = practiceByDay[dateStr] || 0;
      const minutes = Math.floor(durationMs / 60000);
      const level = getIntensityLevel(minutes);
      const levelClass = level > 0 ? ` dashboard__heatmap-cell--level-${level}` : '';
      const tooltip = minutes > 0
        ? `${minutes} min on ${dayNames[d.getDay()]}, ${monthNames[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`
        : `No practice on ${dayNames[d.getDay()]}, ${monthNames[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;

      cells.push(`<div class="dashboard__heatmap-cell${levelClass}" title="${tooltip}"></div>`);
    }
  }

  // Month labels row
  const monthsHtml = monthLabels
    .map((m) => `<span class="dashboard__heatmap-month" style="grid-column: ${m.col + 1}">${m.label}</span>`)
    .join('');

  // Day-of-week labels (Mon, Wed, Fri — rows 2, 4, 6 in 0-indexed grid)
  const dayLabelsHtml = `
    <div class="dashboard__heatmap-days">
      <span></span>
      <span>Mon</span>
      <span></span>
      <span>Wed</span>
      <span></span>
      <span>Fri</span>
      <span></span>
    </div>
  `;

  container.innerHTML = `
    <div class="dashboard__heatmap-months">${monthsHtml}</div>
    <div class="dashboard__heatmap-body">
      ${dayLabelsHtml}
      <div class="dashboard__heatmap-grid">${cells.join('')}</div>
    </div>
  `;
}

export function getIntensityLevel(minutes: number): number {
  if (minutes <= 0) return 0;
  if (minutes < 15) return 1;
  if (minutes < 30) return 2;
  if (minutes < 60) return 3;
  return 4;
}

export function formatISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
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
