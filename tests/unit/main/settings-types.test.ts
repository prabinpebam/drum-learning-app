import { describe, it, expect } from 'vitest';
import { DEFAULT_SETTINGS, DEFAULT_PAD_MAP } from '../../../src/types/settings';

describe('Settings Types and Defaults', () => {
  it('should have all required top-level settings keys', () => {
    expect(DEFAULT_SETTINGS).toHaveProperty('general');
    expect(DEFAULT_SETTINGS).toHaveProperty('azureOpenAI');
    expect(DEFAULT_SETTINGS).toHaveProperty('googleApiKey');
    expect(DEFAULT_SETTINGS).toHaveProperty('midi');
    expect(DEFAULT_SETTINGS).toHaveProperty('practice');
  });

  it('should default to dark theme', () => {
    expect(DEFAULT_SETTINGS.general.theme).toBe('dark');
  });

  it('should default onboarding to not complete', () => {
    expect(DEFAULT_SETTINGS.general.onboardingComplete).toBe(false);
  });

  it('should have empty API credentials by default', () => {
    expect(DEFAULT_SETTINGS.azureOpenAI.apiKey).toBe('');
    expect(DEFAULT_SETTINGS.azureOpenAI.endpoint).toBe('');
    expect(DEFAULT_SETTINGS.googleApiKey).toBe('');
  });

  it('should have correct MIDI defaults', () => {
    expect(DEFAULT_SETTINGS.midi.channel).toBe(10);
    expect(DEFAULT_SETTINGS.midi.hihatPedalCC).toBe(4);
    expect(DEFAULT_SETTINGS.midi.latencyOffsetMs).toBe(0);
  });

  it('should have correct practice defaults', () => {
    expect(DEFAULT_SETTINGS.practice.defaultBpm).toBe(80);
    expect(DEFAULT_SETTINGS.practice.defaultDurationMinutes).toBe(5);
    expect(DEFAULT_SETTINGS.practice.countInBars).toBe(1);
    expect(DEFAULT_SETTINGS.practice.metronomeEnabled).toBe(true);
    expect(DEFAULT_SETTINGS.practice.timingWindow).toBe('beginner');
  });

  it('should have complete TD-17 default pad map', () => {
    // Verify all expected MIDI notes are mapped
    const expectedNotes = [36, 38, 40, 37, 48, 50, 45, 47, 43, 58, 42, 46, 44, 49, 55, 57, 52, 51, 59, 53];
    expectedNotes.forEach((note) => {
      expect(DEFAULT_PAD_MAP[note]).toBeDefined();
      expect(DEFAULT_PAD_MAP[note].pad).toBeTruthy();
      expect(DEFAULT_PAD_MAP[note].zone).toBeTruthy();
    });
  });

  it('should map kick to note 36', () => {
    expect(DEFAULT_PAD_MAP[36]).toEqual({ pad: 'kick', zone: 'head' });
  });

  it('should map snare head to note 38 and rim to note 40', () => {
    expect(DEFAULT_PAD_MAP[38]).toEqual({ pad: 'snare', zone: 'head' });
    expect(DEFAULT_PAD_MAP[40]).toEqual({ pad: 'snare', zone: 'rim' });
  });
});
