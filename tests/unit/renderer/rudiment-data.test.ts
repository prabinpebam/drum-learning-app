import { describe, it, expect } from 'vitest';
import rudiments from '../../../src/data/rudiments.json';

describe('Rudiment Data', () => {
  it('should contain all 40 PAS rudiments', () => {
    expect(rudiments).toHaveLength(40);
  });

  it('should have sequential PAS numbers from 1 to 40', () => {
    const numbers = rudiments.map((r: any) => r.number).sort((a: number, b: number) => a - b);
    for (let i = 0; i < 40; i++) {
      expect(numbers[i]).toBe(i + 1);
    }
  });

  it('should have unique IDs', () => {
    const ids = rudiments.map((r: any) => r.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(40);
  });

  it('should have valid categories', () => {
    const validCategories = ['roll', 'diddle', 'flam', 'drag'];
    rudiments.forEach((r: any) => {
      expect(validCategories).toContain(r.category);
    });
  });

  it('should have valid difficulty levels (1-3)', () => {
    rudiments.forEach((r: any) => {
      expect(r.difficulty).toBeGreaterThanOrEqual(1);
      expect(r.difficulty).toBeLessThanOrEqual(3);
    });
  });

  it('should have pattern with valid subdivision', () => {
    const validSubdivisions = [8, 12, 16, 24];
    rudiments.forEach((r: any) => {
      expect(validSubdivisions).toContain(r.pattern.subdivision);
    });
  });

  it('should have non-empty pattern steps', () => {
    rudiments.forEach((r: any) => {
      expect(r.pattern.steps.length).toBeGreaterThan(0);
    });
  });

  it('should have valid hand values in steps', () => {
    rudiments.forEach((r: any) => {
      r.pattern.steps.forEach((step: any[]) => {
        step.forEach((note: any) => {
          expect(['R', 'L']).toContain(note.hand);
        });
      });
    });
  });

  it('should have tempo with startBpm and targetBpm', () => {
    rudiments.forEach((r: any) => {
      expect(r.tempo.startBpm).toBeGreaterThan(0);
      expect(r.tempo.targetBpm).toBeGreaterThan(0);
      expect(r.tempo.targetBpm).toBeGreaterThanOrEqual(r.tempo.startBpm);
    });
  });

  it('should have Single Stroke Roll as rudiment #1', () => {
    const r = rudiments.find((r: any) => r.number === 1);
    expect(r).toBeDefined();
    expect(r!.name).toContain('Single Stroke Roll');
    expect(r!.category).toBe('roll');
  });

  it('should have Single Paradiddle as rudiment #37', () => {
    const r = rudiments.find((r: any) => r.number === 37);
    expect(r).toBeDefined();
    expect(r!.name).toContain('Paradiddle');
  });

  it('should have flam category rudiments with flam notes', () => {
    const flamRudiments = rudiments.filter((r: any) => r.category === 'flam');
    expect(flamRudiments.length).toBeGreaterThan(0);

    // At least some flam rudiments should have notes with flam=true
    const hasFlams = flamRudiments.some((r: any) =>
      r.pattern.steps.some((step: any[]) =>
        step.some((note: any) => note.flam === true)
      )
    );
    expect(hasFlams).toBe(true);
  });
});
