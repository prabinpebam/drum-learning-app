import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  PracticeEngine,
  type PracticeEngineConfig,
  PracticeState,
} from '../../../src/services/practice-engine';

// Mock metronome
vi.mock('../../../src/services/metronome', () => {
  const metronome = {
    start: vi.fn(),
    stop: vi.fn(),
    setBpm: vi.fn(),
    setBeatsPerBar: vi.fn(),
    setOnBeat: vi.fn(),
    getBpm: vi.fn(() => 80),
    getIsPlaying: vi.fn(() => false),
    getCurrentTime: vi.fn(() => 0),
    getAudioContext: vi.fn(() => null),
  };
  return { metronome };
});

// Mock audio engine
vi.mock('../../../src/services/audio-engine', () => ({
  playDrumSound: vi.fn(),
}));

const makeConfig = (overrides?: Partial<PracticeEngineConfig>): PracticeEngineConfig => ({
  rudimentId: 'single-stroke-roll',
  rudimentName: 'Single Stroke Roll',
  bpm: 80,
  subdivision: 16,
  beatsPerBar: 4,
  activeStepIndices: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
  timingPreset: 'beginner',
  countInBars: 1,
  ...overrides,
});

describe('PracticeEngine', () => {
  let engine: PracticeEngine;

  beforeEach(() => {
    engine = new PracticeEngine();
  });

  it('should initialize in idle state', () => {
    expect(engine.getState()).toBe(PracticeState.Idle);
  });

  it('should configure with rudiment data', () => {
    engine.configure(makeConfig());
    expect(engine.getConfig()?.rudimentId).toBe('single-stroke-roll');
    expect(engine.getConfig()?.bpm).toBe(80);
  });

  it('should transition to count-in state on start', () => {
    engine.configure(makeConfig());
    engine.start();
    expect(engine.getState()).toBe(PracticeState.CountIn);
  });

  it('should skip count-in when countInBars is 0', () => {
    engine.configure(makeConfig({ countInBars: 0 }));
    engine.start();
    expect(engine.getState()).toBe(PracticeState.Playing);
  });

  it('should transition to idle on stop', () => {
    engine.configure(makeConfig());
    engine.start();
    engine.stop();
    expect(engine.getState()).toBe(PracticeState.Idle);
  });

  it('should track BPM changes', () => {
    engine.configure(makeConfig({ bpm: 80 }));
    engine.setBpm(100);
    expect(engine.getConfig()?.bpm).toBe(100);
  });

  it('should clamp BPM to valid range', () => {
    engine.configure(makeConfig({ bpm: 80 }));
    engine.setBpm(10);
    expect(engine.getConfig()?.bpm).toBe(20);
    engine.setBpm(400);
    expect(engine.getConfig()?.bpm).toBe(300);
  });

  it('should return session stats', () => {
    engine.configure(makeConfig());
    const stats = engine.getStats();
    expect(stats.totalSteps).toBe(0);
    expect(stats.hits).toBe(0);
    expect(stats.accuracy).toBe(0);
  });

  it('should emit state change events', () => {
    const listener = vi.fn();
    engine.configure(makeConfig());
    engine.onStateChange(listener);
    engine.start();
    expect(listener).toHaveBeenCalledWith(PracticeState.CountIn);
  });

  it('should emit beat events', () => {
    const listener = vi.fn();
    engine.configure(makeConfig());
    engine.onBeat(listener);
    // Simulate a beat (this would normally come from metronome)
    engine.handleBeat(0, true);
    expect(listener).toHaveBeenCalledWith(0, true);
  });

  it('should calculate count-in beats correctly', () => {
    engine.configure(makeConfig({ countInBars: 2, beatsPerBar: 4 }));
    expect(engine.getCountInBeats()).toBe(8);
  });

  it('should generate session ID on start', () => {
    engine.configure(makeConfig());
    engine.start();
    expect(engine.getSessionId()).toBeTruthy();
    expect(engine.getSessionId()?.length).toBeGreaterThan(0);
  });

  it('should reset stats on new start', () => {
    engine.configure(makeConfig());
    engine.start();
    engine.stop();
    engine.start();
    const stats = engine.getStats();
    expect(stats.hits).toBe(0);
    expect(stats.misses).toBe(0);
  });

  it('should build PracticeSession data on stop', () => {
    engine.configure(makeConfig());
    engine.start();
    // Simulate some playing time
    const session = engine.stop();
    expect(session).toBeTruthy();
    expect(session?.rudimentId).toBe('single-stroke-roll');
    expect(session?.rudimentName).toBe('Single Stroke Roll');
    expect(session?.bpm).toBe(80);
  });

  it('should not start without configuration', () => {
    engine.start();
    expect(engine.getState()).toBe(PracticeState.Idle);
  });

  it('should unsubscribe event listeners', () => {
    const listener = vi.fn();
    engine.configure(makeConfig());
    const unsub = engine.onStateChange(listener);
    unsub();
    engine.start();
    expect(listener).not.toHaveBeenCalled();
  });
});
