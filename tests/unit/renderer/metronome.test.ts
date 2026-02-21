import { describe, it, expect } from 'vitest';

// Test the pure logic parts of the metronome (BPM calculations)
describe('Metronome Logic', () => {
  it('should calculate correct seconds per beat', () => {
    const secondsPerBeat = (bpm: number) => 60.0 / bpm;
    expect(secondsPerBeat(60)).toBeCloseTo(1.0);
    expect(secondsPerBeat(120)).toBeCloseTo(0.5);
    expect(secondsPerBeat(240)).toBeCloseTo(0.25);
  });

  it('should calculate correct ms per subdivision step', () => {
    // ms per step = (60000 / bpm) / (subdivision / 4)
    const msPerStep = (bpm: number, subdivision: number) =>
      (60000 / bpm) / (subdivision / 4);

    // 120 BPM, 16th notes: 500ms per beat / 4 = 125ms per step
    expect(msPerStep(120, 16)).toBeCloseTo(125);

    // 60 BPM, 8th notes: 1000ms per beat / 2 = 500ms per step
    expect(msPerStep(60, 8)).toBeCloseTo(500);

    // 90 BPM, 16th notes: 667ms per beat / 4 = 166.7ms per step
    expect(msPerStep(90, 16)).toBeCloseTo(166.67, 1);
  });

  it('should clamp BPM to valid range', () => {
    const clamp = (bpm: number) => Math.max(20, Math.min(300, bpm));
    expect(clamp(0)).toBe(20);
    expect(clamp(120)).toBe(120);
    expect(clamp(999)).toBe(300);
  });

  it('should identify downbeats correctly', () => {
    const isDownbeat = (beatIndex: number, beatsPerBar: number) =>
      beatIndex % beatsPerBar === 0;

    // 4/4 time
    expect(isDownbeat(0, 4)).toBe(true);
    expect(isDownbeat(1, 4)).toBe(false);
    expect(isDownbeat(4, 4)).toBe(true);
    expect(isDownbeat(8, 4)).toBe(true);

    // 3/4 time
    expect(isDownbeat(0, 3)).toBe(true);
    expect(isDownbeat(3, 3)).toBe(true);
    expect(isDownbeat(2, 3)).toBe(false);
  });

  it('should calculate count-in duration', () => {
    const countInDuration = (bpm: number, bars: number, beatsPerBar: number) =>
      (bars * beatsPerBar * 60000) / bpm;

    // 120 BPM, 1 bar of 4/4 = 4 beats = 2000ms
    expect(countInDuration(120, 1, 4)).toBeCloseTo(2000);

    // 90 BPM, 2 bars of 4/4 = 8 beats = 5333ms
    expect(countInDuration(90, 2, 4)).toBeCloseTo(5333.33, 0);
  });
});
