import { describe, it, expect } from 'vitest';
import { formatPracticeTime, calculateStreakDays } from '../../../src/pages/progress';

describe('Progress Page - Helpers', () => {
  describe('formatPracticeTime', () => {
    it('should format zero as 0m', () => {
      expect(formatPracticeTime(0)).toBe('0m');
    });

    it('should format minutes only', () => {
      expect(formatPracticeTime(1800000)).toBe('30m');
    });

    it('should format hours and minutes', () => {
      expect(formatPracticeTime(5400000)).toBe('1h 30m');
    });

    it('should round down partial minutes', () => {
      expect(formatPracticeTime(90500)).toBe('1m');
    });
  });

  describe('calculateStreakDays', () => {
    it('should return 0 for empty array', () => {
      expect(calculateStreakDays([])).toBe(0);
    });

    it('should return 1 for today only', () => {
      const today = new Date().toISOString().slice(0, 10);
      expect(calculateStreakDays([today])).toBe(1);
    });

    it('should count consecutive days from today', () => {
      const days: string[] = [];
      const d = new Date();
      for (let i = 0; i < 5; i++) {
        days.push(d.toISOString().slice(0, 10));
        d.setDate(d.getDate() - 1);
      }
      expect(calculateStreakDays(days)).toBe(5);
    });

    it('should stop counting at gap', () => {
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      const threeDaysAgo = new Date(today);
      threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

      const days = [
        today.toISOString().slice(0, 10),
        yesterday.toISOString().slice(0, 10),
        threeDaysAgo.toISOString().slice(0, 10),
      ];
      expect(calculateStreakDays(days)).toBe(2);
    });
  });
});
