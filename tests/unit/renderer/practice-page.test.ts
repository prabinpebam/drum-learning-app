import { describe, it, expect, vi } from 'vitest';

// Mock modules before imports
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

vi.mock('../../../src/services/audio-engine', () => ({
  playDrumSound: vi.fn(),
}));

vi.mock('../../../src/services/midi', () => {
  const midiService = {
    onNote: vi.fn(() => vi.fn()),
    onCC: vi.fn(() => vi.fn()),
    isEnabled: vi.fn(() => false),
    enable: vi.fn(),
  };
  return { midiService };
});

import { formatTimer } from '../../../src/pages/practice';

describe('Practice Page - formatTimer', () => {
  it('should format 0ms as 0:00', () => {
    expect(formatTimer(0)).toBe('0:00');
  });

  it('should format seconds correctly', () => {
    expect(formatTimer(30000)).toBe('0:30');
  });

  it('should format minutes and seconds', () => {
    expect(formatTimer(90000)).toBe('1:30');
  });

  it('should pad seconds with leading zero', () => {
    expect(formatTimer(65000)).toBe('1:05');
  });

  it('should handle exact minute values', () => {
    expect(formatTimer(120000)).toBe('2:00');
  });

  it('should handle large values', () => {
    expect(formatTimer(3661000)).toBe('61:01');
  });
});
