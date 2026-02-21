import { describe, it, expect } from 'vitest';
import { DEFAULT_SETTINGS, type GeneralSettings } from '../../../src/types/settings';

describe('TE Theme Types', () => {
  it('should accept te-dark as a valid theme', () => {
    const general: GeneralSettings = {
      ...DEFAULT_SETTINGS.general,
      theme: 'te-dark',
    };
    expect(general.theme).toBe('te-dark');
  });

  it('should accept te-light as a valid theme', () => {
    const general: GeneralSettings = {
      ...DEFAULT_SETTINGS.general,
      theme: 'te-light',
    };
    expect(general.theme).toBe('te-light');
  });

  it('should keep dark as the default theme', () => {
    expect(DEFAULT_SETTINGS.general.theme).toBe('dark');
  });

  it('should still accept original themes', () => {
    const themes: GeneralSettings['theme'][] = ['dark', 'light', 'system', 'te-dark', 'te-light'];
    expect(themes).toHaveLength(5);
    themes.forEach((t) => {
      const general: GeneralSettings = { ...DEFAULT_SETTINGS.general, theme: t };
      expect(general.theme).toBe(t);
    });
  });
});
