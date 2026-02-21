import { describe, it, expect } from 'vitest';
import { getIntensityLevel, formatISODate } from '../../../src/pages/dashboard';

describe('Dashboard Heatmap', () => {
  describe('getIntensityLevel', () => {
    it('should return 0 for no practice', () => {
      expect(getIntensityLevel(0)).toBe(0);
    });

    it('should return 0 for negative minutes', () => {
      expect(getIntensityLevel(-5)).toBe(0);
    });

    it('should return 1 for 1–14 minutes', () => {
      expect(getIntensityLevel(1)).toBe(1);
      expect(getIntensityLevel(14)).toBe(1);
    });

    it('should return 2 for 15–29 minutes', () => {
      expect(getIntensityLevel(15)).toBe(2);
      expect(getIntensityLevel(29)).toBe(2);
    });

    it('should return 3 for 30–59 minutes', () => {
      expect(getIntensityLevel(30)).toBe(3);
      expect(getIntensityLevel(59)).toBe(3);
    });

    it('should return 4 for 60+ minutes', () => {
      expect(getIntensityLevel(60)).toBe(4);
      expect(getIntensityLevel(120)).toBe(4);
    });
  });

  describe('formatISODate', () => {
    it('should format a date as YYYY-MM-DD', () => {
      const d = new Date(2026, 1, 21); // Feb 21, 2026
      expect(formatISODate(d)).toBe('2026-02-21');
    });

    it('should zero-pad single-digit month and day', () => {
      const d = new Date(2026, 0, 5); // Jan 5, 2026
      expect(formatISODate(d)).toBe('2026-01-05');
    });

    it('should handle Dec 31', () => {
      const d = new Date(2025, 11, 31); // Dec 31, 2025
      expect(formatISODate(d)).toBe('2025-12-31');
    });
  });
});
