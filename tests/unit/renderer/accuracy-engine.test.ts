import { describe, it, expect } from 'vitest';
import {
  evaluateHit,
  calculateBeatTimes,
  findClosestBeat,
  createSessionStats,
  updateStats,
  TIMING_PRESETS,
  type HitResult,
} from '../../../src/services/accuracy';

describe('Accuracy Engine', () => {
  describe('evaluateHit', () => {
    const windows = TIMING_PRESETS.beginner;

    it('should rate perfect hit within ±40ms', () => {
      expect(evaluateHit(0, windows)).toBe('perfect');
      expect(evaluateHit(10, windows)).toBe('perfect');
      expect(evaluateHit(-10, windows)).toBe('perfect');
      expect(evaluateHit(40, windows)).toBe('perfect');
      expect(evaluateHit(-40, windows)).toBe('perfect');
    });

    it('should rate great hit within ±70ms', () => {
      expect(evaluateHit(41, windows)).toBe('great');
      expect(evaluateHit(-41, windows)).toBe('great');
      expect(evaluateHit(70, windows)).toBe('great');
    });

    it('should rate good hit within ±110ms', () => {
      expect(evaluateHit(71, windows)).toBe('good');
      expect(evaluateHit(-100, windows)).toBe('good');
      expect(evaluateHit(110, windows)).toBe('good');
    });

    it('should rate off hit within ±160ms', () => {
      expect(evaluateHit(111, windows)).toBe('off');
      expect(evaluateHit(160, windows)).toBe('off');
    });

    it('should rate miss beyond window', () => {
      expect(evaluateHit(161, windows)).toBe('miss');
      expect(evaluateHit(-200, windows)).toBe('miss');
      expect(evaluateHit(500, windows)).toBe('miss');
    });

    it('should work with advanced timing windows', () => {
      const adv = TIMING_PRESETS.advanced;
      expect(evaluateHit(0, adv)).toBe('perfect');
      expect(evaluateHit(15, adv)).toBe('perfect');
      expect(evaluateHit(16, adv)).toBe('great');
      expect(evaluateHit(31, adv)).toBe('good');
      expect(evaluateHit(51, adv)).toBe('off');
      expect(evaluateHit(81, adv)).toBe('miss');
    });
  });

  describe('calculateBeatTimes', () => {
    it('should calculate correct times for 120 BPM 16th notes', () => {
      // At 120 BPM: 1 beat = 500ms, 1 16th note = 125ms
      const times = calculateBeatTimes(120, 16, [0, 1, 2, 3]);
      expect(times[0]).toBeCloseTo(0);
      expect(times[1]).toBeCloseTo(125);
      expect(times[2]).toBeCloseTo(250);
      expect(times[3]).toBeCloseTo(375);
    });

    it('should calculate correct times for 60 BPM 8th notes', () => {
      // At 60 BPM: 1 beat = 1000ms, 1 8th note = 500ms
      const times = calculateBeatTimes(60, 8, [0, 1, 2, 3]);
      expect(times[0]).toBeCloseTo(0);
      expect(times[1]).toBeCloseTo(500);
      expect(times[2]).toBeCloseTo(1000);
      expect(times[3]).toBeCloseTo(1500);
    });

    it('should apply start time offset', () => {
      const times = calculateBeatTimes(120, 16, [0, 1], 1000);
      expect(times[0]).toBeCloseTo(1000);
      expect(times[1]).toBeCloseTo(1125);
    });

    it('should handle sparse active steps', () => {
      // Only steps 0, 4, 8, 12 are active (quarter notes in 16th grid)
      const times = calculateBeatTimes(120, 16, [0, 4, 8, 12]);
      expect(times[0]).toBeCloseTo(0);
      expect(times[1]).toBeCloseTo(500);   // 4 * 125
      expect(times[2]).toBeCloseTo(1000);  // 8 * 125
      expect(times[3]).toBeCloseTo(1500);  // 12 * 125
    });
  });

  describe('findClosestBeat', () => {
    const times = [0, 125, 250, 375, 500]; // 120 BPM 16th notes

    it('should find exact match', () => {
      const result = findClosestBeat(125, times, 160, new Set());
      expect(result).not.toBeNull();
      expect(result!.index).toBe(1);
      expect(result!.offset).toBe(0);
    });

    it('should find closest beat for early hit', () => {
      const result = findClosestBeat(115, times, 160, new Set());
      expect(result).not.toBeNull();
      expect(result!.index).toBe(1);
      expect(result!.offset).toBe(-10); // 10ms early
    });

    it('should find closest beat for late hit', () => {
      const result = findClosestBeat(260, times, 160, new Set());
      expect(result).not.toBeNull();
      expect(result!.index).toBe(2);
      expect(result!.offset).toBe(10); // 10ms late
    });

    it('should return null if no beat within window', () => {
      const result = findClosestBeat(9999, times, 160, new Set());
      expect(result).toBeNull();
    });

    it('should skip already matched indices', () => {
      const matched = new Set([1]); // beat 1 already matched
      const result = findClosestBeat(130, times, 160, matched);
      // Should match beat 2 (250ms) instead of beat 1 (125ms)
      expect(result).not.toBeNull();
      expect(result!.index).toBe(2);
    });
  });

  describe('Session Stats', () => {
    it('should create empty session stats', () => {
      const stats = createSessionStats();
      expect(stats.hits).toBe(0);
      expect(stats.misses).toBe(0);
      expect(stats.accuracy).toBe(0);
      expect(stats.combo).toBe(0);
      expect(stats.hitResults).toHaveLength(0);
    });

    it('should update stats with perfect hit', () => {
      let stats = createSessionStats();
      const result: HitResult = {
        expectedTime: 0,
        actualTime: 5,
        offset: 5,
        rating: 'perfect',
        note: 38,
        velocity: 100,
        stepIndex: 0,
      };
      stats = updateStats(stats, result);

      expect(stats.hits).toBe(1);
      expect(stats.perfect).toBe(1);
      expect(stats.accuracy).toBe(100);
      expect(stats.combo).toBe(1);
    });

    it('should break combo on miss', () => {
      let stats = createSessionStats();

      // 3 hits
      for (let i = 0; i < 3; i++) {
        stats = updateStats(stats, {
          expectedTime: i * 125, actualTime: i * 125, offset: 0,
          rating: 'perfect', note: 38, velocity: 100, stepIndex: i,
        });
      }
      expect(stats.combo).toBe(3);
      expect(stats.maxCombo).toBe(3);

      // Miss
      stats = updateStats(stats, {
        expectedTime: 375, actualTime: 500, offset: 125,
        rating: 'miss', note: 38, velocity: 100, stepIndex: 3,
      });
      expect(stats.combo).toBe(0);
      expect(stats.maxCombo).toBe(3); // preserved

      // Hit again
      stats = updateStats(stats, {
        expectedTime: 500, actualTime: 505, offset: 5,
        rating: 'perfect', note: 38, velocity: 100, stepIndex: 4,
      });
      expect(stats.combo).toBe(1);
    });

    it('should calculate accuracy percentage', () => {
      let stats = createSessionStats();

      // 2 hits, 1 miss
      stats = updateStats(stats, {
        expectedTime: 0, actualTime: 0, offset: 0,
        rating: 'perfect', note: 38, velocity: 100, stepIndex: 0,
      });
      stats = updateStats(stats, {
        expectedTime: 125, actualTime: 130, offset: 5,
        rating: 'great', note: 38, velocity: 100, stepIndex: 1,
      });
      stats = updateStats(stats, {
        expectedTime: 250, actualTime: 500, offset: 250,
        rating: 'miss', note: 38, velocity: 100, stepIndex: 2,
      });

      // 2 hits out of 3 total judged
      expect(stats.accuracy).toBeCloseTo(66.67, 1);
    });

    it('should calculate average offset', () => {
      let stats = createSessionStats();

      stats = updateStats(stats, {
        expectedTime: 0, actualTime: 10, offset: 10,
        rating: 'great', note: 38, velocity: 100, stepIndex: 0,
      });
      stats = updateStats(stats, {
        expectedTime: 125, actualTime: 105, offset: -20,
        rating: 'great', note: 38, velocity: 100, stepIndex: 1,
      });

      // Average: (10 + (-20)) / 2 = -5
      expect(stats.averageOffset).toBeCloseTo(-5);
    });
  });
});
