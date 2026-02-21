/**
 * User settings types — shared between main and renderer processes.
 */

export interface MidiPadMapping {
  pad: string;
  zone: string;
}

export interface MidiPadMap {
  [midiNote: number]: MidiPadMapping;
}

export interface AzureOpenAISettings {
  endpoint: string;
  apiKey: string;
  deployment: string;
  model: string;
  apiVersion: string;
}

export interface MidiSettings {
  defaultDeviceName: string | null;
  channel: number;
  hihatPedalCC: number;
  latencyOffsetMs: number;
  padMap: MidiPadMap;
}

export interface PracticeDefaults {
  defaultBpm: number;
  defaultDurationMinutes: number;
  countInBars: number;
  metronomeEnabled: boolean;
  timingWindow: 'beginner' | 'intermediate' | 'advanced';
}

export interface GeneralSettings {
  theme: 'dark' | 'light' | 'system' | 'te-dark' | 'te-light';
  onboardingComplete: boolean;
  experienceLevel: 'beginner' | 'some-experience' | 'returning' | null;
  goals: string[];
}

export interface UserSettings {
  general: GeneralSettings;
  azureOpenAI: AzureOpenAISettings;
  googleApiKey: string;
  midi: MidiSettings;
  practice: PracticeDefaults;
}

export const DEFAULT_PAD_MAP: MidiPadMap = {
  36: { pad: 'kick', zone: 'head' },
  38: { pad: 'snare', zone: 'head' },
  40: { pad: 'snare', zone: 'rim' },
  37: { pad: 'snare', zone: 'crossstick' },
  48: { pad: 'tom1', zone: 'head' },
  50: { pad: 'tom1', zone: 'rim' },
  45: { pad: 'tom2', zone: 'head' },
  47: { pad: 'tom2', zone: 'rim' },
  43: { pad: 'tom3', zone: 'head' },
  58: { pad: 'tom3', zone: 'rim' },
  42: { pad: 'hihat', zone: 'closed' },
  46: { pad: 'hihat', zone: 'open' },
  44: { pad: 'hihat', zone: 'pedal' },
  49: { pad: 'crash1', zone: 'bow' },
  55: { pad: 'crash1', zone: 'edge' },
  57: { pad: 'crash2', zone: 'bow' },
  52: { pad: 'crash2', zone: 'edge' },
  51: { pad: 'ride', zone: 'bow' },
  59: { pad: 'ride', zone: 'edge' },
  53: { pad: 'ride', zone: 'bell' },
};

export const DEFAULT_SETTINGS: UserSettings = {
  general: {
    theme: 'dark',
    onboardingComplete: false,
    experienceLevel: null,
    goals: [],
  },
  azureOpenAI: {
    endpoint: '',
    apiKey: '',
    deployment: '',
    model: '',
    apiVersion: '2024-04-01-preview',
  },
  googleApiKey: '',
  midi: {
    defaultDeviceName: null,
    channel: 10,
    hihatPedalCC: 4,
    latencyOffsetMs: 0,
    padMap: DEFAULT_PAD_MAP,
  },
  practice: {
    defaultBpm: 80,
    defaultDurationMinutes: 5,
    countInBars: 1,
    metronomeEnabled: true,
    timingWindow: 'beginner',
  },
};
