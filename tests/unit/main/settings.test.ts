import { describe, it, expect, vi } from 'vitest';

vi.mock('electron');

vi.mock('electron-store', () => {
  const backingStore: Record<string, unknown> = {};

  class MockStore {
    constructor(options?: { defaults?: Record<string, unknown> }) {
      if (options?.defaults) {
        for (const [key, value] of Object.entries(options.defaults)) {
          if (!(key in backingStore)) {
            backingStore[key] = value;
          }
        }
      }
    }

    get(key: string, defaultValue?: unknown): unknown {
      return key in backingStore ? backingStore[key] : defaultValue;
    }

    set(key: string, value: unknown): void {
      backingStore[key] = value;
    }

    delete(key: string): void {
      delete backingStore[key];
    }

    clear(): void {
      for (const k of Object.keys(backingStore)) {
        delete backingStore[k];
      }
    }

    has(key: string): boolean {
      return key in backingStore;
    }
  }

  return { default: MockStore };
});

import { getSettings, saveSettings } from '../../../electron/services/store';
import { DEFAULT_SETTINGS } from '../../../src/types/settings';

describe('Settings Store', () => {
  it('should return settings (falls back to default)', () => {
    const result = getSettings();
    expect(result).toBeDefined();
    expect(result).toEqual(DEFAULT_SETTINGS);
  });

  it('should save settings and return success', () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      general: { ...DEFAULT_SETTINGS.general, theme: 'light' as const },
    };

    const result = saveSettings(settings);
    expect(result).toEqual({ success: true });
  });
});

describe('Settings Defaults', () => {
  it('should have correct default theme', () => {
    expect(DEFAULT_SETTINGS.general.theme).toBe('dark');
  });

  it('should have correct default MIDI channel', () => {
    expect(DEFAULT_SETTINGS.midi.channel).toBe(10);
  });

  it('should have correct default practice BPM', () => {
    expect(DEFAULT_SETTINGS.practice.defaultBpm).toBe(80);
  });

  it('should have default TD-17 pad map', () => {
    const padMap = DEFAULT_SETTINGS.midi.padMap;
    expect(padMap[36]).toEqual({ pad: 'kick', zone: 'head' });
    expect(padMap[38]).toEqual({ pad: 'snare', zone: 'head' });
    expect(padMap[42]).toEqual({ pad: 'hihat', zone: 'closed' });
    expect(padMap[51]).toEqual({ pad: 'ride', zone: 'bow' });
  });
});
