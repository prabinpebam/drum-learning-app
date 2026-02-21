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

import { formatRecordingDuration } from '../../../src/pages/free-play';

describe('Free Play - formatRecordingDuration', () => {
  it('should format 0ms as "0.0s"', () => {
    expect(formatRecordingDuration(0)).toBe('0.0s');
  });

  it('should format 1500ms as "1.5s"', () => {
    expect(formatRecordingDuration(1500)).toBe('1.5s');
  });

  it('should format 60000ms as "60.0s"', () => {
    expect(formatRecordingDuration(60000)).toBe('60.0s');
  });

  it('should format 123456ms as "123.5s"', () => {
    expect(formatRecordingDuration(123456)).toBe('123.5s');
  });
});
