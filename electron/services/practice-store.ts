/**
 * Practice Data Store — Persists practice sessions and rudiment progress.
 */

import Store from 'electron-store';
import type { PracticeSession, RudimentProgress, PracticeStats } from '../../src/types/practice';

interface PracticeSchema {
  sessions: PracticeSession[];
  progress: Record<string, RudimentProgress>;
}

const storeOptions: Record<string, unknown> = {
  name: 'drum-learning-app-practice',
  defaults: {
    sessions: [],
    progress: {},
  },
};

if (process.env.DRUMFLOW_TEST_DATA_DIR) {
  storeOptions.cwd = process.env.DRUMFLOW_TEST_DATA_DIR;
}

const store = new Store<PracticeSchema>(storeOptions as ConstructorParameters<typeof Store<PracticeSchema>>[0]);

export function savePracticeSession(session: PracticeSession): { success: boolean } {
  const sessions = store.get('sessions', []);
  sessions.push(session);
  store.set('sessions', sessions);

  // Update rudiment progress
  updateRudimentProgress(session);

  return { success: true };
}

export function getPracticeHistory(limit?: number): PracticeSession[] {
  const sessions = store.get('sessions', []);
  // Sort by date descending
  const sorted = [...sessions].sort((a, b) =>
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  return limit ? sorted.slice(0, limit) : sorted;
}

export function getRudimentProgress(rudimentId: string): RudimentProgress | null {
  const progress = store.get('progress', {});
  return progress[rudimentId] || null;
}

export function getAllRudimentProgress(): Record<string, RudimentProgress> {
  return store.get('progress', {});
}

export function getPracticeStats(): PracticeStats {
  const sessions = store.get('sessions', []);
  const progress = store.get('progress', {});

  const practiceByDay: Record<string, number> = {};
  for (const s of sessions) {
    const day = s.date.slice(0, 10);
    practiceByDay[day] = (practiceByDay[day] || 0) + s.durationMs;
  }

  const practiceDays = Object.keys(practiceByDay).sort();

  const totalPracticeMs = sessions.reduce((sum, s) => sum + s.durationMs, 0);

  // Calculate streak
  const today = new Date().toISOString().slice(0, 10);
  let currentStreak = 0;
  let checkDate = new Date(today);

  while (true) {
    const dateStr = checkDate.toISOString().slice(0, 10);
    if (practiceDays.includes(dateStr)) {
      currentStreak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }

  // Longest streak
  let longestStreak = 0;
  let streak = 0;
  const sortedDays = [...practiceDays].sort();
  for (let i = 0; i < sortedDays.length; i++) {
    if (i === 0) {
      streak = 1;
    } else {
      const prev = new Date(sortedDays[i - 1]);
      const curr = new Date(sortedDays[i]);
      const diffDays = (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24);
      streak = diffDays === 1 ? streak + 1 : 1;
    }
    longestStreak = Math.max(longestStreak, streak);
  }

  return {
    totalSessions: sessions.length,
    totalPracticeMs,
    rudimentsPracticed: Object.keys(progress).length,
    currentStreak,
    longestStreak,
    practiceDays,
    practiceByDay,
  };
}

function updateRudimentProgress(session: PracticeSession): void {
  const progress = store.get('progress', {});
  const existing = progress[session.rudimentId];

  if (existing) {
    progress[session.rudimentId] = {
      ...existing,
      bestAccuracy: Math.max(existing.bestAccuracy, session.accuracy),
      bestBpm: Math.max(existing.bestBpm, session.bpm),
      sessionCount: existing.sessionCount + 1,
      totalPracticeMs: existing.totalPracticeMs + session.durationMs,
      lastPracticed: session.date,
    };
  } else {
    progress[session.rudimentId] = {
      rudimentId: session.rudimentId,
      bestAccuracy: session.accuracy,
      bestBpm: session.bpm,
      sessionCount: 1,
      totalPracticeMs: session.durationMs,
      lastPracticed: session.date,
    };
  }

  store.set('progress', progress);
}
