import { describe, it, expect } from 'vitest';
import { calculateLatencyOffset } from '../../../src/pages/midi-setup';

describe('calculateLatencyOffset', () => {
  it('should return 0 for an empty array', () => {
    expect(calculateLatencyOffset([])).toBe(0);
  });

  it('should return the single value rounded to nearest integer', () => {
    expect(calculateLatencyOffset([15])).toBe(15);
  });

  it('should return the single value when it is negative', () => {
    expect(calculateLatencyOffset([-23])).toBe(-23);
  });

  it('should average multiple values', () => {
    // (10 + 20 + 30) / 3 = 20
    expect(calculateLatencyOffset([10, 20, 30])).toBe(20);
  });

  it('should average mixed positive and negative values', () => {
    // (10 + -20 + 30 + -10) / 4 = 10 / 4 = 2.5 -> 3
    expect(calculateLatencyOffset([10, -20, 30, -10])).toBe(3);
  });

  it('should round to nearest integer', () => {
    // (10 + 11) / 2 = 10.5 -> 11
    expect(calculateLatencyOffset([10, 11])).toBe(11);
  });

  it('should round negative averages correctly', () => {
    // (-5 + -8) / 2 = -6.5 -> -7 (Math.round rounds -6.5 to -6 in JS)
    // Actually Math.round(-6.5) === -6 in JS (rounds to +Infinity)
    expect(calculateLatencyOffset([-5, -8])).toBe(-6);
  });

  it('should handle all zeros', () => {
    expect(calculateLatencyOffset([0, 0, 0, 0])).toBe(0);
  });

  it('should handle typical calibration data (8 beats)', () => {
    // Simulated: user consistently hitting 12ms late
    const diffs = [10, 14, 11, 13, 12, 15, 9, 12];
    // sum = 96, avg = 12
    expect(calculateLatencyOffset(diffs)).toBe(12);
  });
});
