/**
 * Practice data types — shared between main and renderer.
 */

export interface PracticeSession {
  id: string;
  rudimentId: string;
  rudimentName: string;
  date: string;         // ISO 8601
  durationMs: number;
  bpm: number;
  accuracy: number;     // 0-100
  perfect: number;
  great: number;
  good: number;
  off: number;
  misses: number;
  totalSteps: number;
  maxCombo: number;
  averageOffset: number;
}

export interface RudimentProgress {
  rudimentId: string;
  bestAccuracy: number;
  bestBpm: number;
  sessionCount: number;
  totalPracticeMs: number;
  lastPracticed: string; // ISO 8601
}

export interface PracticeStats {
  totalSessions: number;
  totalPracticeMs: number;
  rudimentsPracticed: number;
  currentStreak: number;   // consecutive days
  longestStreak: number;
  practiceDays: string[];  // ISO date strings
  practiceByDay: Record<string, number>; // "YYYY-MM-DD" → total durationMs
}
