# Data Models Specification

## Overview

All data models used for persistence and runtime state. Storage engine per model is specified. All JSON schemas include required fields and default values.

---

## 1. Rudiment Definition

**Storage:** Bundled JSON file (`data/rudiments.json`), read-only at runtime.

```typescript
interface Rudiment {
  id: string;                          // e.g., "single-stroke-roll"
  name: string;                        // "Single Stroke Roll"
  pasNumber: number;                   // PAS number (1-40), 0 for non-PAS
  category: 'roll' | 'diddle' | 'flam' | 'drag' | 'hybrid';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  description: string;
  sticking: string[];                  // ["R","L","R","L",...] per subdivision
  pattern: RudimentPattern;
  tempoRange: { min: number; max: number };
  startingTempo: number;               // Recommended starting BPM
  tips: string[];
  relatedRudiments: string[];          // IDs of related rudiments
  videoReferences: string[];           // YouTube video IDs
}

interface RudimentPattern {
  timeSignature: [number, number];     // e.g., [4, 4]
  subdivision: number;                 // Steps per bar: 8, 12, 16, 24
  steps: PatternStep[];
}

interface PatternStep {
  step: number;                        // 0-indexed position in the bar
  pad: 'snare' | 'kick' | 'hihat' | 'tom1' | 'tom2' | 'tom3' | 'crash1' | 'crash2' | 'ride';
  hand: 'R' | 'L' | null;             // null for kick/pedal
  accent: boolean;                     // Accented stroke
  grace: boolean;                      // Grace note (flams, drags)
  velocity: number;                    // Suggested velocity (0-127), default 80
}
```

---

## 2. Practice Session Record

**Storage:** `electron-store` initially. Migrate to SQLite if >500 sessions.

```typescript
interface PracticeSession {
  id: string;                          // UUID
  date: string;                        // ISO 8601 timestamp
  type: 'rudiment' | 'song' | 'free-play';
  rudimentId: string | null;           // null for song/free-play
  songId: string | null;               // null for rudiment/free-play
  durationSeconds: number;
  bpm: number;
  accuracy: number | null;             // 0-100 percentage, null for free-play
  totalNotes: number;
  hitNotes: number;
  missedNotes: number;
  maxCombo: number;
  averageDeltaMs: number;              // Average timing offset
  tendency: 'early' | 'late' | 'balanced';
  ratingCounts: {
    perfect: number;
    great: number;
    good: number;
    off: number;
    miss: number;
  };
  personalBest: boolean;               // Was this a new personal best?
}
```

---

## 3. Rudiment Progress

**Storage:** `electron-store`, keyed by rudiment ID.

```typescript
interface RudimentProgress {
  rudimentId: string;
  status: 'new' | 'in-progress' | 'mastered';  // mastered = 90%+ accuracy at target tempo
  bestAccuracy: number;                // Best accuracy percentage ever
  bestBpm: number;                     // Highest BPM with 80%+ accuracy
  totalPracticeTime: number;           // Seconds
  sessionCount: number;
  lastPracticed: string | null;        // ISO 8601 timestamp
  tempoHistory: TempoRecord[];         // For tempo timeline chart
}

interface TempoRecord {
  date: string;                        // ISO 8601 date
  bpm: number;                         // Clean max BPM that session
  accuracy: number;                    // Accuracy at that BPM
}
```

---

## 4. User Settings

**Storage:** `electron-store` with optional encryption for API keys.

```typescript
interface UserSettings {
  general: {
    theme: 'dark' | 'light' | 'system';
    onboardingComplete: boolean;
    experienceLevel: 'beginner' | 'some-experience' | 'returning' | null;
    goals: string[];
  };
  azureOpenAI: {
    endpoint: string;
    apiKey: string;
    deployment: string;
    model: string;
  };
  googleApiKey: string;
  midi: {
    defaultDeviceName: string | null;   // Auto-detect if null
    channel: number;                    // Default: 10
    hihatPedalCC: number;              // Default: 4
    latencyOffsetMs: number;           // Calibration offset, default: 0
    padMap: MidiPadMap;
  };
  practice: {
    defaultBpm: number;                // Default: 80
    defaultDurationMinutes: number;    // Default: 5
    countInBars: number;               // Default: 1
    metronomeEnabled: boolean;         // Default: true
    timingWindow: 'beginner' | 'intermediate' | 'advanced';
    // beginner=150ms, intermediate=100ms, advanced=50ms
  };
}
```

---

## 5. MIDI Pad Map

**Storage:** Part of UserSettings.

```typescript
interface MidiPadMap {
  [midiNote: number]: {
    pad: string;     // 'kick' | 'snare' | 'hihat' | 'tom1' | 'tom2' | 'tom3' | 'crash1' | 'crash2' | 'ride' | 'aux'
    zone: string;    // 'head' | 'rim' | 'bow' | 'edge' | 'bell' | 'open' | 'closed' | 'pedal' | 'crossstick'
  };
}

// Factory default: Roland TD-17 GM map
const DEFAULT_PAD_MAP: MidiPadMap = {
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
```

---

## 6. Video Playlist Entry

**Storage:** Local JSON file (`userData/data/video-playlist.json`).

```typescript
interface VideoEntry {
  id: string;                          // YouTube video ID
  title: string;
  channelName: string;
  thumbnailUrl: string;
  durationSeconds: number;
  tags: string[];                      // User-editable: "rock", "no-drums", "beginner"
  bpm: number | null;                  // User-specified BPM
  difficulty: 'beginner' | 'intermediate' | 'advanced' | null;
  addedDate: string;                   // ISO 8601
  lastWatched: string | null;
  notes: string;                       // User notes about the video
  sortOrder: number;                   // For manual ordering
}
```

---

## 7. LLM Conversation History

**Storage:** Local JSON files (`userData/data/conversations/`), one file per conversation.

```typescript
interface Conversation {
  id: string;                          // UUID
  title: string;                       // Auto-generated from first message
  createdAt: string;
  updatedAt: string;
  messages: ConversationMessage[];
}

interface ConversationMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
  timestamp: string;
}
```

---

## 8. MIDI Recording (Free Play)

**Storage:** Local JSON files (`userData/data/recordings/`).

```typescript
interface MidiRecording {
  id: string;
  date: string;
  durationMs: number;
  bpm: number | null;                  // If metronome was on
  events: MidiEvent[];
}

interface MidiEvent {
  timestampMs: number;                 // Relative to recording start
  type: 'noteOn' | 'noteOff' | 'cc';
  note: number;                        // MIDI note number
  velocity: number;                    // 0-127
  pad: string;                         // Resolved pad name from pad map
  zone: string;                        // Resolved zone
}
```

---

## 9. App State (Runtime Only — Not Persisted)

```typescript
interface AppState {
  currentPage: string;
  midi: {
    connected: boolean;
    deviceName: string | null;
    hihatPosition: number;             // 0 (open) to 127 (closed)
    lastNote: { pad: string; velocity: number; timestamp: number } | null;
  };
  practice: {
    active: boolean;
    currentRudimentId: string | null;
    currentBpm: number;
    elapsed: number;                   // Seconds
    accuracy: number;
    combo: number;
    results: HitResult[];
  };
  theme: 'dark' | 'light';
}
```
