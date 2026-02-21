# User Flows Specification

## Overview

This document defines every major user flow in the app. Each flow covers the entry point, steps, decision points, error states, and terminal states. Flows reference the design system components from `design-system/03-components.md`.

### Error Handling Conventions (All Flows)

| Scenario | Behavior |
|----------|----------|
| LLM API call fails | Show toast "Could not reach AI service. Check your API settings.", retry button. Feature degrades gracefully — lesson planner shows offline state. |
| YouTube embed fails to load | Show error card: "Video unavailable. [Open in browser] [Try again]". CSP violation logged. |
| YouTube Data API quota exceeded | Show warning: "YouTube search limit reached for today. You can still add videos by URL." |
| MIDI device disconnects mid-practice | Pause practice immediately, show modal: "MIDI device disconnected. [Reconnect] [End Practice]". Save partial session data. |
| MIDI device not found on startup | Show status LED red in sidebar. Non-blocking — all non-MIDI features work normally. |
| Settings save fails | Show toast "Could not save settings. Please try again." Keep form data intact. |
| Data import corrupt | Show error: "Import file is invalid. Please check the file format." Do not overwrite existing data. |

### Offline Behavior

| Feature | Online | Offline |
|---------|--------|---------|
| Rudiment Practice (MIDI) | Full | Full |
| Free Play | Full | Full |
| Progress Tracking | Full | Full |
| MIDI Setup | Full | Full |
| Settings | Full | Full (except API test buttons disabled) |
| Song Practice (saved) | Video plays | Metadata visible, video unavailable message |
| Video Search / Discover | Full | Unavailable, show "No internet" state |
| Lesson Planning (LLM) | Full | Unavailable, show "No internet" state |

When offline, the sidebar shows a subtle "Offline" indicator next to features that require internet.

---

## Flow 1: First Launch / Onboarding

**Goal:** Get a new user set up and ready to practice within 5 minutes.

```
[App Launch]
    │
    ▼
[Welcome Screen]
  "Welcome to DrumFlow" + drum kit illustration
  [Get Started] button
    │
    ▼
[Step 1: MIDI Setup]
  "Connect your drum kit"
  ├── TD-17 detected → [Show detected device, LED green]
  │   [Confirm] → Step 2
  │
  ├── No device detected → [Show troubleshooting tips]
  │   [Skip for now] → Step 2
  │   [Retry] → Re-scan
  │
  └── [Test Pads] → Hit each pad, app shows which pad + velocity
      Visual: drum kit diagram lights up per hit
      [Done Testing] → Step 2
    │
    ▼
[Step 2: Experience Level]
  "What's your drumming experience?"
  ○ Complete Beginner (never played)
  ○ Some Experience (played a bit)
  ○ Returning Player (played before, getting back in)
  Selected level → sets initial rudiment difficulty + lesson recommendations
    │
    ▼
[Step 3: Goals (Optional)]
  "What do you want to focus on?"
  □ Learn rudiments & technique
  □ Play along with songs
  □ Track my practice
  □ Get personalized lesson plans
  [Continue] (multi-select, at least 1)
    │
    ▼
[Step 4: API Keys (Optional)]
  "Enable AI Lesson Planning?"
  [Set up now] → Settings API config panel
  [Skip, I'll do this later] → Skip
    │
    ▼
[Dashboard / Home]
  Onboarding complete flag saved
  Show "Quick Start" card with first recommended action
```

---

## Flow 2: Rudiment Practice

**Goal:** Select a rudiment, configure practice parameters, play along, receive accuracy feedback.

```
[Sidebar: Practice > Rudiments]
    │
    ▼
[Rudiments Browser]
  Grid/list of all rudiments
  Filters: Category (rolls/diddles/flams/drags), Difficulty, Status (new/in-progress/mastered)
  Sort: Alphabetical, Difficulty, Recently Practiced
  Search field
    │
  User selects a rudiment (e.g., "Single Stroke Roll")
    │
    ▼
[Rudiment Detail / Practice View]
  ┌──────────────────────────────────────────┐
  │  Single Stroke Roll                       │
  │  Category: Roll | Difficulty: Beginner    │
  │  Sticking: R L R L R L R L               │
  │                                           │
  │  [Step Sequencer Pattern Display]          │
  │  Kick:  [ ][ ][ ][ ] [ ][ ][ ][ ]        │
  │  Snare: [■][ ][■][ ] [■][ ][■][ ]        │
  │                                           │
  │  [Practice Controls]                       │
  │  BPM: [60] [+][-]   [Tap Tempo]          │
  │  Duration: [2 min] [5 min] [10 min] [∞]  │
  │  Count-in: [1 bar]                        │
  │  [Loop ∞]  [Metronome ♩]                  │
  │                                           │
  │  [▶ Start Practice]                       │
  └──────────────────────────────────────────┘
    │
  User clicks [Start Practice]
    │
    ▼
[Count-in Phase]
  Metronome plays count-in (1 bar)
  Beat indicator: [1] [2] [3] [4] flashing in sync
  Step sequencer cursor at start position
    │
    ▼
[Active Practice]
  ├── Metronome ticking (if enabled)
  ├── Step sequencer cursor advancing
  ├── MIDI input processed:
  │   ├── Hit matches expected note → Accuracy indicator (perfect/great/good/off)
  │   ├── Hit does not match → "Extra hit" indicator (subtle)
  │   └── Expected note missed → "Miss" indicator (red X)
  ├── Real-time stats visible:
  │   │ Accuracy: 87%  |  Combo: 12  |  BPM: 60  |  Time: 1:23
  │
  ├── User presses [Stop] → End Practice
  └── Timer reaches duration → End Practice
    │
    ▼
[Practice Session Summary]
  ┌──────────────────────────────────────────┐
  │  Session Complete!                        │
  │                                           │
  │  Accuracy: 87% [████████░░] Great!       │
  │  Max Combo: 24                            │
  │  Total Notes: 128 (Hit: 111, Miss: 17)   │
  │  Timing: Slightly early (-12ms avg)       │
  │  Duration: 2:00                           │
  │  BPM: 60                                  │
  │                                           │
  │  [Personal Best! ★ Previous: 82%]        │
  │                                           │
  │  [Practice Again] [Increase BPM] [Done]  │
  └──────────────────────────────────────────┘
    │
  ├── [Practice Again] → Loop back to Active Practice (same settings)
  ├── [Increase BPM] → Increment BPM by 5, start new session
  └── [Done] → Return to Rudiment Detail
```

---

## Flow 3: Song Practice (YouTube Play-Along)

**Goal:** Practice drumming along with a YouTube video (drumless track).

```
[Sidebar: Practice > Songs]
    │
    ▼
[My Songs Library]
  User's saved YouTube videos (drumless tracks)
  Grid of video cards: thumbnail, title, BPM tag, difficulty
  [+ Add Song] button
  [Search YouTube] button
    │
  ├── [+ Add Song] → Manual URL entry
  │   Paste YouTube URL → App fetches metadata → Add to library
  │
  ├── [Search YouTube] → YouTube search panel
  │   Search query → Results from YouTube Data API v3
  │   User selects video → [Add to Library] or [Practice Now]
  │
  └── User clicks existing song card
    │
    ▼
[Song Practice View]
  ┌──────────────────────────────────────────┐
  │  [YouTube iFrame Player - 16:9]           │
  │  ┌─────────────────────────────────┐      │
  │  │         Video playback          │      │
  │  └─────────────────────────────────┘      │
  │                                           │
  │  Song Title - Artist                      │
  │  BPM: 120 (editable)                      │
  │                                           │
  │  [Practice Controls]                       │
  │  [▶ Play Video] [Loop Section] [Slow Down]│
  │  [Metronome ♩] [Count-in]                 │
  │                                           │
  │  [MIDI Monitor]                            │
  │  Last hit: Snare (vel: 87)  HiHat: Open  │
  │  ┌─Accuracy Timeline─────────────┐       │
  │  │ ● ● ● ○ ● ● ○ ● ● ● ● ○    │       │
  │  └───────────────────────────────┘       │
  └──────────────────────────────────────────┘
    │
  User plays along with video
  MIDI input captured, basic timing feedback shown
    │
  Video ends or user stops
    │
    ▼
[Session Summary]
  Basic stats: time played, notes detected
  [Play Again] [Choose Another Song] [Done]
```

---

## Flow 4: AI Lesson Planning

**Goal:** Get a personalized lesson plan from the LLM.

```
[Sidebar: Lessons]
    │
    ▼
[Lesson Planner]
  ├── API configured?
  │   ├── No → [Configure API in Settings] prompt card
  │   └── Yes → Chat interface ready
    │
    ▼
[Chat Interface]
  System prompt: "You are a drum teacher assistant..."
  Pre-built prompts available:
    "Create a weekly practice plan for a beginner"
    "I want to work on my single stroke roll speed"
    "Suggest songs for a beginner to play along with"
    "Review my practice data and suggest improvements"
    │
  User types message or selects pre-built prompt
    │
    ▼
[LLM Streaming Response]
  AI message appears with streaming text
  May include:
    - Structured lesson plan (formatted markdown)
    - Rudiment recommendations (linkable to practice section)
    - BPM targets
    - Video recommendations
    │
  User continues conversation (multi-turn)
  Chat history persisted locally
    │
  User can:
  ├── [Save Lesson Plan] → Saves to local storage, accessible from Lessons section
  ├── [Start Practice] on recommended rudiment → Navigate to rudiment practice
  └── [New Conversation] → Clears chat, starts fresh
```

---

## Flow 5: Video Discovery & Curation

**Goal:** Find and save YouTube videos for inspiration and practice.

```
[Sidebar: Videos]
    │
    ▼
[Video Library]
  Tabs: [My Playlist] [Discover] [Recently Watched]
    │
  ├── [My Playlist Tab]
  │   User's curated video list (stored locally as JSON)
  │   Video cards with: thumbnail, title, tags, last watched
  │   [+ Add Video] → URL entry or search
  │   Drag to reorder
  │   Right-click → [Remove] [Edit Tags] [Practice Along]
  │
  ├── [Discover Tab]
  │   ├── API key configured?
  │   │   ├── No → "Configure Google API Key" prompt
  │   │   └── Yes → Curated categories:
  │   │       ├── Drumless Tracks (for practice)
  │   │       ├── Drum Covers & Tutorials
  │   │       ├── Rudiment Demonstrations
  │   │       └── Inspiring Performances
  │   │
  │   Search bar → YouTube Data API search
  │   Results: video cards with [Add to Playlist] button
  │
  └── [Recently Watched Tab]
      Auto-tracked history of watched videos
```

---

## Flow 6: Progress Tracking

**Goal:** View practice history, trends, and achievements.

```
[Sidebar: Progress]
    │
    ▼
[Progress Dashboard]
  ┌──────────────────────────────────────────┐
  │  Overview                                 │
  │                                           │
  │  [Practice Heat Map - GitHub style]       │
  │  Mon Tue Wed Thu Fri Sat Sun             │
  │  [░][█][█][░][█][█][░]  ← this week     │
  │                                           │
  │  Current Streak: 5 days 🔥               │
  │  Total Practice Time: 12h 34m            │
  │  Rudiments Practiced: 8 / 40             │
  │                                           │
  │  [Rudiment Progress]                      │
  │  Single Stroke Roll:  ████████░░ 120 BPM │
  │  Double Stroke Roll:  ██████░░░░  80 BPM │
  │  Paradiddle:          █████░░░░░  75 BPM │
  │                                           │
  │  [Tempo Timeline Chart]                   │
  │  Line graph: max clean BPM over time      │
  │                                           │
  │  [Recent Sessions]                        │
  │  Today: 15 min, Single Stroke, 87% acc   │
  │  Yesterday: 20 min, Paradiddle, 72% acc  │
  │  ...                                      │
  └──────────────────────────────────────────┘
```

---

## Flow 7: MIDI Setup & Configuration

**Goal:** Connect, configure, and test the MIDI drum kit.

```
[Sidebar: MIDI Setup]
    │
    ▼
[MIDI Configuration]
  ┌──────────────────────────────────────────┐
  │  MIDI Devices                             │
  │                                           │
  │  [●] Roland TD-17 (Connected)             │
  │      Port: USB MIDI                       │
  │      Channel: 10                          │
  │      [Disconnect]                         │
  │                                           │
  │  [Scan for Devices]                       │
  │                                           │
  │  [Pad Mapping]                            │
  │  ┌──────────────────────────────────┐     │
  │  │  Kick:    Note 36 (C1)  [Learn] │     │
  │  │  Snare:   Note 38 (D1)  [Learn] │     │
  │  │  HiHat:   Note 42 (F#1) [Learn] │     │
  │  │  Tom 1:   Note 48 (C2)  [Learn] │     │
  │  │  ...                             │     │
  │  └──────────────────────────────────┘     │
  │                                           │
  │  [MIDI Learn Mode]                        │
  │  "Hit the pad you want to assign"         │
  │  Currently mapping: [Kick]                │
  │  Hit detected: Note 36, Vel: 95           │
  │  [Confirm] [Cancel]                       │
  │                                           │
  │  [Latency Calibration]                    │
  │  "Tap along with the metronome"           │
  │  Offset: -3ms                             │
  │  [Start Calibration] [Reset to Default]   │
  │                                           │
  │  [Test Mode]                              │
  │  Live drum kit visualization              │
  │  Hit any pad → visual + audio feedback    │
  │  Velocity meter per pad                   │
  └──────────────────────────────────────────┘
```

---

## Flow 8: Settings

**Goal:** Configure API keys, preferences, and app behavior.

```
[Sidebar: Settings]
    │
    ▼
[Settings Page]
  Sections (vertical scroll):

  [General]
    Theme: [Dark ●] [Light ○] [System ○]
    Language: [English ▾]

  [Azure OpenAI Configuration]
    Endpoint: [__________________________]
    API Key:  [__________________________] [Show/Hide]
    Deployment: [________________________]
    Model: [_____________________________]
    [Test Connection] → Shows success/failure
    [Save]

  [Google API Key (YouTube)]
    API Key: [___________________________] [Show/Hide]
    [Test Connection]
    [Save]

  [MIDI]
    Default Device: [Auto-detect ▾]
    MIDI Channel: [10 ▾]
    Hi-Hat Pedal CC: [4 ▾]
    [Go to MIDI Setup →]

  [Practice Defaults]
    Default BPM: [80]
    Default Duration: [5 min ▾]
    Count-in: [1 bar ▾]
    Metronome Sound: [Click ▾]
    Timing Window: [Beginner (150ms) ▾] / [Intermediate (100ms)] / [Advanced (50ms)]

  [Data]
    Export Practice Data: [Export JSON]
    Import Practice Data: [Import]
    Clear All Data: [Clear] (with confirmation dialog)

  [About]
    Version: 1.0.0
    [Check for Updates]
```

---

## Flow 9: Free Play Mode

**Goal:** Open-ended drumming with real-time visual feedback and no scoring.

```
[Sidebar: Practice > Free Play]
    │
    ▼
[Free Play View]
  ┌──────────────────────────────────────────┐
  │  Free Play                                │
  │                                           │
  │  [Drum Kit Visualization]                 │
  │  Visual representation of drum kit        │
  │  Pads light up on MIDI hit               │
  │  Velocity shown via brightness/size       │
  │                                           │
  │  [Optional: Metronome]                    │
  │  BPM: [120] [Metronome On/Off]           │
  │                                           │
  │  [Optional: Recording]                    │
  │  [● Record] → Captures MIDI events        │
  │  [■ Stop] → Saves recording               │
  │  [▶ Play Back] → Replays on step sequencer│
  │                                           │
  │  [Live Stats]                             │
  │  Hits/min: 240  |  Avg Velocity: 78      │
  │  Hi-Hat: Open   |  Last: Snare (vel: 92) │
  └──────────────────────────────────────────┘
```
