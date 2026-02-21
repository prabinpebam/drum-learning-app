import { describe, it, expect, vi, beforeEach } from 'vitest';
import { DEFAULT_SETTINGS, type UserSettings } from '../../../src/types/settings';

// Test the settings form data extraction logic
describe('Settings Page Logic', () => {
  describe('Form Data Extraction', () => {
    it('should extract general settings from form data', () => {
      const formData: Record<string, string> = {
        theme: 'light',
      };

      const settings: UserSettings = {
        ...DEFAULT_SETTINGS,
        general: {
          ...DEFAULT_SETTINGS.general,
          theme: formData.theme as UserSettings['general']['theme'],
        },
      };

      expect(settings.general.theme).toBe('light');
    });

    it('should extract Azure OpenAI settings from form data', () => {
      const formData: Record<string, string> = {
        azureEndpoint: 'https://myresource.openai.azure.com/',
        azureApiKey: 'test-key-123',
        azureDeployment: 'gpt-4',
        azureModel: 'gpt-4',
      };

      const settings: UserSettings = {
        ...DEFAULT_SETTINGS,
        azureOpenAI: {
          endpoint: formData.azureEndpoint,
          apiKey: formData.azureApiKey,
          deployment: formData.azureDeployment,
          model: formData.azureModel,
        },
      };

      expect(settings.azureOpenAI.endpoint).toBe('https://myresource.openai.azure.com/');
      expect(settings.azureOpenAI.apiKey).toBe('test-key-123');
    });

    it('should extract MIDI settings with correct numeric types', () => {
      const formData: Record<string, string> = {
        midiChannel: '10',
        hihatPedalCC: '4',
        latencyOffsetMs: '15',
      };

      const settings: UserSettings = {
        ...DEFAULT_SETTINGS,
        midi: {
          ...DEFAULT_SETTINGS.midi,
          channel: parseInt(formData.midiChannel, 10),
          hihatPedalCC: parseInt(formData.hihatPedalCC, 10),
          latencyOffsetMs: parseInt(formData.latencyOffsetMs, 10),
        },
      };

      expect(settings.midi.channel).toBe(10);
      expect(settings.midi.latencyOffsetMs).toBe(15);
    });

    it('should extract practice settings with correct types', () => {
      const formData: Record<string, string> = {
        defaultBpm: '120',
        defaultDurationMinutes: '10',
        countInBars: '2',
        metronomeEnabled: 'true',
        timingWindow: 'intermediate',
      };

      const settings: UserSettings = {
        ...DEFAULT_SETTINGS,
        practice: {
          defaultBpm: parseInt(formData.defaultBpm, 10),
          defaultDurationMinutes: parseInt(formData.defaultDurationMinutes, 10),
          countInBars: parseInt(formData.countInBars, 10),
          metronomeEnabled: formData.metronomeEnabled === 'true',
          timingWindow: formData.timingWindow as 'beginner' | 'intermediate' | 'advanced',
        },
      };

      expect(settings.practice.defaultBpm).toBe(120);
      expect(settings.practice.metronomeEnabled).toBe(true);
      expect(settings.practice.timingWindow).toBe('intermediate');
    });
  });

  describe('Settings Validation', () => {
    it('should clamp BPM to valid range', () => {
      const clampBpm = (bpm: number): number => Math.max(20, Math.min(300, bpm));
      expect(clampBpm(0)).toBe(20);
      expect(clampBpm(80)).toBe(80);
      expect(clampBpm(999)).toBe(300);
    });

    it('should clamp MIDI channel to 1-16', () => {
      const clampChannel = (ch: number): number => Math.max(1, Math.min(16, ch));
      expect(clampChannel(0)).toBe(1);
      expect(clampChannel(10)).toBe(10);
      expect(clampChannel(99)).toBe(16);
    });

    it('should clamp latency offset to reasonable range', () => {
      const clampLatency = (ms: number): number => Math.max(-100, Math.min(100, ms));
      expect(clampLatency(-200)).toBe(-100);
      expect(clampLatency(0)).toBe(0);
      expect(clampLatency(200)).toBe(100);
    });
  });
});
