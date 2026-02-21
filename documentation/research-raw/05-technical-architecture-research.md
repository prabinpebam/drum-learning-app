# Technical Architecture Research: Electron + MIDI Drum Learning App

## Research Date: February 2026

---

## 1. ELECTRON APP ARCHITECTURE PATTERNS

### Recommended Architecture for This App

#### Process Model
- **Main Process**: Manages application lifecycle, system-level MIDI access (if needed beyond Web MIDI), file system operations, and window management.
- **Renderer Process**: Runs the UI. Uses Web MIDI API for MIDI access, Web Audio API for audio, Canvas/WebGL for visualizations.
- **Preload Script**: Bridges main and renderer processes securely. Exposes specific APIs (file access, system info) via `contextBridge`.

#### Key Architecture Decisions

##### MIDI in Renderer vs. Main Process
- **Recommendation: Renderer process (Web MIDI API)**
  - Simpler architecture — MIDI data stays in the same process as the UI that reacts to it.
  - Lower latency — no IPC overhead between main and renderer.
  - Web MIDI API is well-supported in Chromium/Electron.
  - Sufficient for our use case (receiving Note On/Off, CC messages).
- **When to use Main Process MIDI**: Only if Web MIDI API has platform-specific issues (rare on Windows with USB-MIDI) or if multiple windows need shared MIDI access.

##### Audio Engine
- **Web Audio API** for all audio needs:
  - Metronome click generation.
  - Backing track playback.
  - Audio analysis (if using microphone for sound monitoring).
  - Low-latency audio scheduling using `AudioContext.currentTime`.
- **AudioWorklet** for custom processing (e.g., onset detection for sound monitoring).
- **Audio buffer size**: Target 256 samples at 44.1kHz (~5.8ms latency). Allow user configuration for systems that need larger buffers.

##### State Management
- **Local state**: Application state (current lesson, practice session data, UI state) managed in the renderer process.
- **Persistent state**: User preferences, practice history, lesson progress, custom song lists — stored locally.
  - **Options**: `localStorage`, `IndexedDB`, or `electron-store` (JSON file-based).
  - **Recommendation**: Use `electron-store` for settings and `IndexedDB` for practice data (handles large datasets better).
- **LLM conversation state**: Chat history stored in `IndexedDB` with session management.

---

## 2. MIDI IMPLEMENTATION ARCHITECTURE

### MIDI Service Layer

```
┌─────────────────────────────────────────────┐
│                 UI Layer                     │
│  (Lesson View, Practice View, Dashboard)    │
├─────────────────────────────────────────────┤
│              MIDI Service                    │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
│  │ Device   │  │ Note     │  │ Timing   │  │
│  │ Manager  │  │ Mapper   │  │ Engine   │  │
│  └──────────┘  └──────────┘  └──────────┘  │
├─────────────────────────────────────────────┤
│           Web MIDI API Layer                 │
├─────────────────────────────────────────────┤
│        OS MIDI Subsystem (WinMM)            │
├─────────────────────────────────────────────┤
│     USB-MIDI Hardware (Roland TD-17)        │
└─────────────────────────────────────────────┘
```

### Components

#### Device Manager
- Enumerates available MIDI inputs on startup and when devices change.
- Auto-detects known devices (Roland TD-17) by name/manufacturer.
- Handles connection/disconnection events.
- Provides a UI for selecting the active MIDI input.

#### Note Mapper
- Translates raw MIDI note numbers to logical drum names.
- Default mapping for Roland TD-17 (hard-coded but overridable).
- Custom mapping UI for other devices.
- Handles multi-zone pads (snare head vs. rim, ride bow vs. bell).
- Configuration stored persistently.

#### Timing Engine
- Maintains a high-resolution internal clock synchronized with audio playback.
- Receives MIDI events with timestamps.
- Compares MIDI event timestamps against expected note times from the current exercise/lesson.
- Calculates timing offset (early/late in milliseconds).
- Applies timing windows (configurable based on difficulty level).
- Emits scored events to the UI layer.

### MIDI Data Flow (Detailed)

```
User hits pad
    │
    ▼
TD-17 generates MIDI Note On [channel, note, velocity]
    │
    ▼
USB-MIDI transmits to computer (~3ms)
    │
    ▼
OS MIDI subsystem receives message
    │
    ▼
Web MIDI API delivers to renderer process
with DOMHighResTimeStamp (~<1ms)
    │
    ▼
MIDI Service receives event
    │
    ├──► Note Mapper: MIDI note 38 → "Snare Head"
    │
    ├──► Timing Engine: Expected at t=1000ms, received at t=1007ms
    │    → Offset: +7ms (slightly late)
    │    → Within timing window: YES
    │    → Score: 95/100
    │
    └──► UI Update: Flash snare indicator green, show timing indicator
```

---

## 3. PRACTICE DATA SCHEMA

### Session Record
```json
{
  "sessionId": "uuid",
  "startTime": "2026-02-21T18:30:00Z",
  "endTime": "2026-02-21T19:00:00Z",
  "duration": 1800,
  "exercises": [
    {
      "exerciseId": "single-stroke-roll-001",
      "exerciseType": "rudiment",
      "exerciseName": "Single Stroke Roll",
      "tempo": 100,
      "duration": 300,
      "totalNotes": 400,
      "correctNotes": 372,
      "accuracy": 0.93,
      "timingOffsets": {
        "mean": 4.2,
        "stddev": 12.8,
        "min": -28,
        "max": 35,
        "distribution": [/* histogram buckets */]
      },
      "velocityStats": {
        "mean": 85,
        "stddev": 15,
        "evenness": 0.82
      },
      "personalBest": false,
      "previousBestTempo": 95
    }
  ],
  "overallAccuracy": 0.91,
  "midiDevice": "Roland TD-17",
  "notes": "Focused on evening out left hand dynamics"
}
```

### Progress Record (Per Exercise)
```json
{
  "exerciseId": "single-stroke-roll-001",
  "exerciseName": "Single Stroke Roll",
  "category": "rudiment",
  "firstAttempt": "2026-01-15T10:00:00Z",
  "totalAttempts": 47,
  "totalPracticeTime": 5400,
  "tempoHistory": [
    { "date": "2026-01-15", "maxCleanTempo": 80 },
    { "date": "2026-01-22", "maxCleanTempo": 90 },
    { "date": "2026-02-01", "maxCleanTempo": 100 },
    { "date": "2026-02-15", "maxCleanTempo": 115 }
  ],
  "accuracyHistory": [
    { "date": "2026-01-15", "accuracy": 0.72, "tempo": 80 },
    { "date": "2026-02-15", "accuracy": 0.94, "tempo": 115 }
  ],
  "currentLevel": "intermediate",
  "masteryStatus": "in-progress",
  "masteryTempo": 140,
  "masteryAccuracy": 0.95
}
```

---

## 4. KEY TECHNOLOGY DECISIONS

### Canvas vs. WebGL for Note Visualization
- **Canvas 2D**: Simpler API, sufficient for 2D note displays, good performance for moderate element counts.
- **WebGL**: Needed for 3D perspective (Melodics-style note highway), particle effects, or very high element counts.
- **Recommendation**: Start with Canvas 2D for MVP. Move to WebGL if 3D visualization is desired. A 2D top-down or side-scrolling note view is adequate and simpler to build.

### Audio Scheduling Strategy
- **Web Audio API clock** (`AudioContext.currentTime`) is the most reliable timing source in the browser.
- Schedule audio events (metronome clicks, backing track) using Web Audio API's scheduling, not `setTimeout`/`setInterval`.
- **Lookahead scheduling**: Schedule audio events 100ms in advance using a recurring check (via `setInterval` at 25ms). This prevents gaps even if the JavaScript event loop is briefly blocked.
- **Sync MIDI comparison to audio clock**: When evaluating MIDI timing, compare against the audio clock, not wall time, to avoid drift.

### Responsive Layout for Variable Screen Sizes
- Primary target: Desktop (1280x720 minimum, 1920x1080 optimal).
- The app should be functional at 1280x720 but use additional space at higher resolutions.
- Consider that a significant portion of the screen may be "not looked at" during active playing (the player is looking at their kit). Key information (next notes, timing feedback) should be large and centrally positioned.

### YouTube Integration Architecture
- **IFrame API for playback**: Embed YouTube player in an iframe. Control via the YouTube IFrame API (play, pause, seek, volume, playback rate).
- **Playback rate control**: The YouTube IFrame API supports `setPlaybackRate()` for slowing down songs. Useful for practice.
- **No audio extraction**: Cannot separate drum track from YouTube audio (YouTube ToS + technical limitation). However, the user can manually curate songs that already have no drums.
- **Sync with practice**: The app can start YouTube playback and simultaneously start MIDI monitoring, effectively creating a play-along experience. Precise sync may be challenging due to YouTube player buffering.

---

## 5. SECURITY AND PRIVACY CONSIDERATIONS

### API Key Storage
- Azure OpenAI API key and Google YouTube API key stored in local app settings.
- **Not in plaintext in a config file**: Use `electron-store` with encryption or the OS keychain via `keytar` for sensitive values.
- Keys are never sent to any server other than the intended API endpoint.

### MIDI Data Privacy
- All MIDI data is processed locally. No practice data is sent to external servers.
- Practice history is stored locally only.
- LLM integration: When sending practice data to the LLM for personalized feedback, ensure only aggregated statistics are sent, not raw MIDI data streams.

### Content Security Policy
- Allow: YouTube embeds (`https://www.youtube.com`), Azure OpenAI endpoint (user-configured), Google API (`https://www.googleapis.com`).
- Block: All other external connections.
- No arbitrary code execution from external sources.

---

## 6. PERFORMANCE BENCHMARKS

### Target Performance Metrics
| Metric | Target | Notes |
|---|---|---|
| MIDI input-to-visual-feedback latency | < 16ms (one frame at 60fps) | Critical for "feels responsive" |
| Audio output latency | < 10ms | For metronome and feedback sounds |
| Note highway frame rate | 60fps | Smooth scrolling essential |
| App startup time | < 3 seconds | To launch screen |
| MIDI device detection | < 1 second | After USB connection |
| YouTube embed load | < 2 seconds | After URL provided |
| LLM response start (streaming) | < 1 second | First token from Azure OpenAI |

### Optimization Strategies
- **requestAnimationFrame** for all visual updates tied to MIDI input.
- **Web Workers** for heavy computation (practice statistics, audio analysis) to keep the UI thread free.
- **Efficient DOM updates**: Minimize DOM manipulation during active practice. Use Canvas for the practice visualization, not DOM elements.
- **Lazy loading**: Load lesson content, YouTube embeds, and heavy resources on demand, not at startup.
- **IndexedDB transactions**: Batch writes to IndexedDB; don't write on every MIDI event. Buffer and write at the end of exercises or at regular intervals.
