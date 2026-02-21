/**
 * Progress Page — View practice history, rudiment progress, and trends.
 */

import type { PracticeStats, PracticeSession, RudimentProgress } from '../types/practice';
import { chartSvg, drumSvg, renderEmptyState } from '../components/empty-states';

export function renderProgressPage(container: HTMLElement): void {
  container.innerHTML = `
    <div class="progress-page" data-testid="page-progress">
      <!-- Stats Overview -->
      <div class="progress-page__stats" id="progress-stats">
        <div class="dashboard__stat-card">
          <span class="dashboard__stat-value" id="progress-total-sessions">—</span>
          <span class="dashboard__stat-label">Total Sessions</span>
        </div>
        <div class="dashboard__stat-card">
          <span class="dashboard__stat-value" id="progress-total-time">—</span>
          <span class="dashboard__stat-label">Practice Time</span>
        </div>
        <div class="dashboard__stat-card">
          <span class="dashboard__stat-value" id="progress-rudiments-count">—</span>
          <span class="dashboard__stat-label">Rudiments Practiced</span>
        </div>
        <div class="dashboard__stat-card">
          <span class="dashboard__stat-value" id="progress-streak">—</span>
          <span class="dashboard__stat-label">Day Streak</span>
        </div>
      </div>

      <!-- Rudiment Progress -->
      <section class="card progress-page__section">
        <h2 class="progress-page__section-title">
          <i class="fas fa-drum"></i> Rudiment Progress
        </h2>
        <div id="rudiment-progress-list" class="progress-page__rudiments">
          <p class="dashboard__empty">No rudiment progress yet. Start practicing!</p>
        </div>
      </section>

      <!-- Recent Sessions -->
      <section class="card progress-page__section">
        <h2 class="progress-page__section-title">
          <i class="fas fa-history"></i> Session History
        </h2>
        <div id="session-history" class="progress-page__sessions">
          <p class="dashboard__empty">No sessions yet.</p>
        </div>
      </section>
    </div>
  `;

  initProgressPage();
}

async function initProgressPage(): Promise<void> {
  const [stats, allProgress, sessions] = await Promise.all([
    window.electronAPI.getPracticeStats(),
    window.electronAPI.getAllRudimentProgress(),
    window.electronAPI.getPracticeHistory(20),
  ]);

  renderOverviewStats(stats);
  renderRudimentProgress(allProgress);
  renderSessionHistory(sessions);
}

function renderOverviewStats(stats: PracticeStats): void {
  const sessionsEl = document.getElementById('progress-total-sessions');
  const timeEl = document.getElementById('progress-total-time');
  const rudimentsEl = document.getElementById('progress-rudiments-count');
  const streakEl = document.getElementById('progress-streak');

  if (sessionsEl) sessionsEl.textContent = String(stats.totalSessions);
  if (timeEl) timeEl.textContent = formatPracticeTime(stats.totalPracticeMs);
  if (rudimentsEl) rudimentsEl.textContent = String(stats.rudimentsPracticed);
  if (streakEl) streakEl.textContent = String(stats.currentStreak);
}

function renderRudimentProgress(progress: Record<string, RudimentProgress>): void {
  const container = document.getElementById('rudiment-progress-list');
  if (!container) return;

  const entries = Object.values(progress);
  if (entries.length === 0) {
    container.innerHTML = renderEmptyState({
      svg: drumSvg(),
      title: 'No rudiment progress yet',
      description: 'Complete a practice session to start tracking your rudiment progress.',
    });
    return;
  }

  // Sort by last practiced (most recent first)
  entries.sort((a, b) => new Date(b.lastPracticed).getTime() - new Date(a.lastPracticed).getTime());

  container.innerHTML = entries
    .map((p) => {
      const accuracyColor = p.bestAccuracy >= 90
        ? 'var(--accuracy-perfect)'
        : p.bestAccuracy >= 70
          ? 'var(--accuracy-great)'
          : p.bestAccuracy >= 50
            ? 'var(--accuracy-good)'
            : 'var(--accuracy-off)';

      return `
        <div class="progress-page__rudiment-row">
          <div class="progress-page__rudiment-info">
            <span class="progress-page__rudiment-name">${p.rudimentId.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</span>
            <span class="progress-page__rudiment-meta">${p.sessionCount} sessions</span>
          </div>
          <div class="progress-page__rudiment-stats">
            <span class="progress-page__rudiment-bpm">${p.bestBpm} BPM</span>
            <div class="progress-page__accuracy-bar">
              <div class="progress-page__accuracy-fill" style="width: ${p.bestAccuracy}%; background: ${accuracyColor};"></div>
            </div>
            <span class="progress-page__rudiment-accuracy">${Math.round(p.bestAccuracy)}%</span>
          </div>
        </div>
      `;
    })
    .join('');
}

function renderSessionHistory(sessions: PracticeSession[]): void {
  const container = document.getElementById('session-history');
  if (!container) return;

  if (sessions.length === 0) {
    container.innerHTML = renderEmptyState({
      svg: chartSvg(),
      title: 'No sessions yet',
      description: 'Your practice session history will appear here.',
    });
    return;
  }

  container.innerHTML = `
    <table class="progress-page__table">
      <thead>
        <tr>
          <th>Rudiment</th>
          <th>BPM</th>
          <th>Accuracy</th>
          <th>Combo</th>
          <th>Date</th>
        </tr>
      </thead>
      <tbody>
        ${sessions.map((s) => `
          <tr>
            <td class="progress-page__session-name">${s.rudimentName}</td>
            <td class="progress-page__session-bpm">${s.bpm}</td>
            <td class="progress-page__session-accuracy">${Math.round(s.accuracy)}%</td>
            <td>${s.maxCombo}</td>
            <td class="progress-page__session-date">${formatRelativeDate(s.date)}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

// --- Utility Functions (exported for testing) ---

export function formatPracticeTime(ms: number): string {
  const minutes = Math.floor(ms / 60000);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}h ${remainingMinutes}m`;
}

export function calculateStreakDays(practiceDays: string[]): number {
  if (practiceDays.length === 0) return 0;

  const daySet = new Set(practiceDays);
  const today = new Date();
  let streak = 0;

  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);

    if (daySet.has(dateStr)) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}
