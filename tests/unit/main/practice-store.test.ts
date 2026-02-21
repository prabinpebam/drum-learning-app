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
  savePracticeSession,
  getPracticeHistory,
  getRudimentProgress,
  getAllRudimentProgress,
  getPracticeStats,
} from '../../../electron/services/practice-store';
import type { PracticeSession } from '../../../src/types/practice';

const mockSession: PracticeSession = {
  id: 'test-session-1',
  rudimentId: 'single-stroke-roll',
  rudimentName: 'Single Stroke Roll',
  date: '2026-02-21T10:00:00.000Z',
  durationMs: 120000,
  bpm: 80,
  accuracy: 85,
  perfect: 10,
  great: 5,
  good: 3,
  off: 1,
  misses: 2,
  totalSteps: 21,
  maxCombo: 8,
  averageOffset: -5,
};

describe('Practice Store', () => {
  it('should save a practice session', () => {
    const result = savePracticeSession(mockSession);
    expect(result).toEqual({ success: true });
  });

  it('should retrieve practice history', () => {
    const history = getPracticeHistory();
    expect(history.length).toBeGreaterThan(0);
    expect(history[0].rudimentId).toBe('single-stroke-roll');
  });

  it('should retrieve limited practice history', () => {
    // Save another session
    savePracticeSession({
      ...mockSession,
      id: 'test-session-2',
      date: '2026-02-21T11:00:00.000Z',
    });

    const limited = getPracticeHistory(1);
    expect(limited.length).toBe(1);
  });

  it('should update rudiment progress on session save', () => {
    const progress = getRudimentProgress('single-stroke-roll');
    expect(progress).not.toBeNull();
    expect(progress!.rudimentId).toBe('single-stroke-roll');
    expect(progress!.bestAccuracy).toBe(85);
    expect(progress!.sessionCount).toBeGreaterThanOrEqual(1);
  });

  it('should get all rudiment progress', () => {
    const all = getAllRudimentProgress();
    expect(all['single-stroke-roll']).toBeDefined();
  });

  it('should update best accuracy when improved', () => {
    savePracticeSession({
      ...mockSession,
      id: 'test-session-3',
      accuracy: 95,
    });

    const progress = getRudimentProgress('single-stroke-roll');
    expect(progress!.bestAccuracy).toBe(95);
  });

  it('should return practiceByDay aggregating durationMs per day', () => {
    // Sessions from above are all on 2026-02-21
    const stats = getPracticeStats();
    expect(stats.practiceByDay).toBeDefined();
    expect(stats.practiceByDay['2026-02-21']).toBeGreaterThan(0);
    // Should sum all sessions on that day (3 sessions × 120000ms = 360000ms)
    expect(stats.practiceByDay['2026-02-21']).toBe(360000);
  });

  it('should aggregate practiceByDay across multiple days', () => {
    savePracticeSession({
      ...mockSession,
      id: 'test-session-4',
      date: '2026-02-20T14:00:00.000Z',
      durationMs: 60000,
    });

    const stats = getPracticeStats();
    expect(stats.practiceByDay['2026-02-20']).toBe(60000);
    expect(stats.practiceByDay['2026-02-21']).toBe(360000);
    expect(stats.practiceDays).toContain('2026-02-20');
    expect(stats.practiceDays).toContain('2026-02-21');
  });
});
