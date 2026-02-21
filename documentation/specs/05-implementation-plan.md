# Implementation Plan

## Implementation Principles

1. **Strict TDD**: Every feature starts with failing tests. Unit tests (Vitest) first, then e2e (Playwright). No code without a test.
2. **Design Tokens First**: All styles reference tokens. No hardcoded values ever.
3. **IPC Contract First**: Define TypeScript types for IPC channels before implementing either side.
4. **Incremental Delivery**: Each gate produces a working app. Features build on previous gates.
5. **Security by Default**: contextIsolation, no nodeIntegration, CSP from day one.
6. **Offline-First Mindset**: Core features (practice, MIDI, progress) must work without internet.
7. **Measure Early**: Performance budgets checked from Gate 1. MIDI latency tested with real hardware ASAP.

---

## Gate 0A: Tooling & Electron Skeleton

**Goal:** Bootable Electron app with build tooling, testing infrastructure, and IPC foundation.

### Tasks

| # | Task | Details |
|---|------|---------|
| 0A.1 | Initialize npm project | `package.json`, TypeScript config, ESLint config |
| 0A.2 | Set up Electron with electron-vite | Main process, preload, renderer entry points |
| 0A.3 | Configure Vitest | `vitest.config.ts`, Electron module mock, test runner scripts |
| 0A.4 | Configure Playwright for Electron | `playwright.config.ts`, Electron launch fixture, first sanity test |
| 0A.5 | Set up IPC channel types | Shared `ipc-channels.ts` and `electron-api.d.ts` |
| 0A.6 | Set up electron-store | Settings persistence with schema validation |
| 0A.7 | Data format versioning | Add `dataVersion` field to store schema with migration function pattern |

### Pass Criteria
- [ ] `npm run dev` launches a blank Electron window
- [ ] `npm run test:unit` passes (skeleton tests for main process and preload)
- [ ] `npm run test:e2e` passes (launches app, verifies window opens)
- [ ] IPC types compile and are importable from both main and renderer
- [ ] electron-store reads/writes settings with schema validation

---

## Gate 0B: Design System & App Shell

**Goal:** Full app shell with design tokens, theming, navigation, and base components.

### Tasks

| # | Task | Details |
|---|------|---------|
| 0B.1 | Implement design tokens CSS | `tokens.css` with all primitives, spacing, typography, shadows, z-index |
| 0B.2 | Implement dark and light themes | `theme-dark.css`, `theme-light.css` with all semantic tokens |
| 0B.3 | Create base HTML shell | `index.html` with CSP meta tag, font loading (Inter, JetBrains Mono, FontAwesome) |
| 0B.4 | Build sidebar navigation component | Full nav with icons, active state, collapse, MIDI LED |
| 0B.5 | Build page routing | Simple hash-based SPA router with page transitions |
| 0B.6 | Build page header and main content container | Header with breadcrumbs, scrollable content area |
| 0B.7 | Implement theme toggle | Dark/light switching via data-theme, system preference detection |
| 0B.8 | Build reusable base components | Button (primary/secondary/ghost), Input, Card, LED indicator |

### Pass Criteria
- [ ] `npm run dev` launches window with sidebar + main content + dark theme
- [ ] Theme toggle switches between dark and light instantly
- [ ] Sidebar navigation switches between placeholder pages
- [ ] CSP is set and YouTube/Azure domains are allowlisted
- [ ] All styles use design tokens — zero hardcoded values
- [ ] Base components render correctly in both themes

---

## Gate 1: Settings & MIDI Foundation

**Goal:** Users can configure API keys and connect MIDI devices.

### Tasks

| # | Task | Details |
|---|------|---------|
| 1.1 | Settings page UI | Form layout for all settings sections (General, Azure OpenAI, Google API, MIDI defaults, Practice defaults) |
| 1.2 | Settings IPC handlers | `settings:get`, `settings:save` with electron-store |
| 1.3 | API key test buttons | Test Azure OpenAI connection, test Google API key |
| 1.4 | MIDI Setup page UI | Device list, pad mapping table, MIDI Learn mode, latency calibration |
| 1.5 | Web MIDI integration | `webmidi` v3 setup, device detection, note/CC listeners |
| 1.6 | MIDI pad mapping | Configurable pad map with TD-17 defaults, MIDI Learn mode |
| 1.7 | MIDI test mode | Live drum kit visualization — pads light up on hit |
| 1.8 | MIDI status indicator | Sidebar LED showing connection status |
| 1.9 | Latency calibration | Tap-along metronome, calculate average offset |
| 1.10 | MIDI mock for CI testing | `MockMIDIInput` class injecting into Web MIDI API for Playwright tests |

### Pass Criteria
- [ ] Settings page renders all fields, saves/loads values
- [ ] API test buttons verify connectivity (or show error)
- [ ] MIDI device detected and listed when TD-17 connected
- [ ] Hitting a drum pad shows the correct pad name + velocity in the UI
- [ ] MIDI Learn mode: hit pad → assigns MIDI note to pad slot
- [ ] Sidebar LED is green when MIDI connected, off when not
- [ ] Latency calibration produces a reasonable offset value
- [ ] All above verified by Vitest unit tests AND Playwright e2e tests

---

## Gate 2: Rudiment Practice (Core Feature)

**Goal:** Users can browse rudiments, practice with MIDI, and see real-time accuracy feedback.

### Tasks

| # | Task | Details |
|---|------|---------|
| 2.1 | Bundle rudiment data | `data/rudiments.json` with all 40 PAS rudiments in defined schema |
| 2.2 | Rudiment browser page | Card grid with filters (category, difficulty, status), search |
| 2.3 | Rudiment detail/practice view | Pattern info, step sequencer display, practice controls |
| 2.4a | Step sequencer: static grid | Grid rendering with channel colors, beat grouping |
| 2.4b | Step sequencer: playback cursor | Cursor synced to BPM clock via requestAnimationFrame |
| 2.4c | Step sequencer: hit overlay | Accuracy indicators per step during practice |
| 2.4d | Step sequencer: variable subdivision | Support 8, 12, 16, 24 steps with adaptive grouping |
| 2.4e | Step sequencer: interactive editing | Click to toggle steps, shift+click for velocity |
| 2.5 | Metronome (Web Audio API) | Click sound scheduled via AudioContext, visual beat indicator |
| 2.6 | Count-in | Configurable bars, visual countdown before practice starts |
| 2.7 | Accuracy engine | Timing window matching, scoring, combo tracking, early/late tendency |
| 2.8 | Real-time accuracy display | Per-hit indicators, live stats (accuracy %, combo, hits/misses) |
| 2.9 | Practice session recording | Capture session data to PracticeSession schema |
| 2.10 | Session summary screen | Post-practice stats, personal best detection |
| 2.11 | Transport bar | Play/stop/record controls, BPM display, timer |
| 2.12 | Audio engine service | Initialize AudioContext, manage audio scheduling |
| 2.13 | Web Audio drum synthesizer | Basic kick, snare, hi-hat sounds via oscillators and noise |
| 2.14 | Reference pattern playback | Play rudiment pattern aloud at set BPM so users hear the target |

### Pass Criteria
- [ ] All 40 rudiments browsable with working filters
- [ ] Step sequencer renders correct pattern for each rudiment
- [ ] Metronome audibly clicks in time at set BPM
- [ ] MIDI hits during practice produce real-time accuracy feedback
- [ ] Session summary shows correct accuracy, combo, and timing data
- [ ] Practice sessions persist and appear in history
- [ ] Performance: MIDI-to-visual < 16ms, sequencer at 60fps up to 200 BPM

---

## Gate 3: Progress Tracking

**Goal:** Users can view their practice history, rudiment progress, and trends.

### Tasks

| # | Task | Details |
|---|------|---------|
| 3.1 | Rudiment progress tracking | Persist per-rudiment best BPM, accuracy, session count |
| 3.2 | Progress dashboard page | Overview cards (streak, total time, rudiments count) |
| 3.3 | Practice heat map | GitHub-style calendar visualization |
| 3.4 | Rudiment progress bars | Per-rudiment progress with best BPM indicator |
| 3.5 | Tempo timeline chart | Line chart showing BPM improvement over time |
| 3.6 | Recent sessions list | Table of past sessions with key stats |
| 3.7 | Dashboard home page | Quick start card, streak, recent sessions, suggestions |

### Pass Criteria
- [ ] After practicing, rudiment progress updates correctly
- [ ] Heat map shows practice days with correct intensity
- [ ] Tempo timeline shows BPM improvement trend
- [ ] Dashboard loads with correct aggregated data
- [ ] All data survives app restart

---

## Gate 4: Video & YouTube Integration

**Goal:** Users can browse, save, and practice along with YouTube videos.

### Tasks

| # | Task | Details |
|---|------|---------|
| 4.1 | Video playlist data management | CRUD for video entries, local JSON persistence |
| 4.2 | Video library page | My Playlist, Discover, Recently Watched tabs |
| 4.3 | YouTube search (Data API v3) | Search endpoint, result display, quota awareness |
| 4.4 | YouTube IFrame embed | Embed player in song practice view, CSP verified |
| 4.5 | Add video by URL | Manual URL entry, metadata fetch |
| 4.6 | Song practice view | Video player + MIDI monitor + drum kit visualization |
| 4.7 | Video card component | Thumbnail, title, metadata, tags, action buttons |
| 4.8 | API key required prompt | Graceful degradation when YouTube API key not configured |

### Pass Criteria
- [ ] YouTube search returns results when API key configured
- [ ] Videos play correctly in embedded iframe
- [ ] Users can add, remove, tag, and reorder videos in playlist
- [ ] Song practice view shows live MIDI feedback alongside video
- [ ] App works without YouTube API key (manual URL entry only)
- [ ] CSP does not block YouTube embed resources

---

## Gate 5: AI Lesson Planning

**Goal:** Users can chat with an LLM for personalized lesson plans.

### Tasks

| # | Task | Details |
|---|------|---------|
| 5.1 | Azure OpenAI client wrapper | Main process service using `openai` npm package, AzureOpenAI client |
| 5.2 | Streaming response via IPC | Main→renderer push for streaming tokens |
| 5.3 | Chat UI component | Message bubbles, streaming indicator, input bar |
| 5.4 | Lesson planner page | Chat interface with suggested prompts |
| 5.5 | Conversation persistence | Save/load conversations, conversation list |
| 5.6 | System prompt | Drum teacher context, student level awareness |
| 5.7 | Graceful degradation | Offline/unconfigured state, error handling |

### Pass Criteria
- [ ] Sending a message produces a streaming LLM response
- [ ] Conversations persist across app restarts
- [ ] Multiple conversations can be created and switched between
- [ ] Graceful error when API not configured or unreachable
- [ ] Suggested prompts work correctly

---

## Gate 6: Free Play & Recording

**Goal:** Open-ended drumming with visual feedback and optional recording.

### Tasks

| # | Task | Details |
|---|------|---------|
| 6.1 | Free play page | Drum kit visualization, live MIDI feedback |
| 6.2 | Drum kit visual component | Top-down or front-facing kit diagram, pads light on hit |
| 6.3 | Live stats display | Hits/min, average velocity, hi-hat state |
| 6.4 | MIDI recording | Capture timestamped MIDI events during free play |
| 6.5 | Recording playback | Replay recording, visualize on step sequencer |
| 6.6 | Optional metronome | Toggle metronome during free play |

### Pass Criteria
- [ ] Hitting pads produces visual + audio feedback in real-time
- [ ] Recording captures all MIDI events with correct timestamps
- [ ] Playback replays events on the visual kit at correct timing
- [ ] Hi-hat pedal state reflected in UI

---

## Gate 7: Onboarding & Polish

**Goal:** First-run experience, refinements, edge cases, a11y.

### Tasks

| # | Task | Details |
|---|------|---------|
| 7.1 | Onboarding flow | Welcome screen, MIDI setup, experience level, goals |
| 7.2 | Empty states | SVG illustrations for all empty views |
| 7.3 | Keyboard shortcuts | All shortcuts from layout spec |
| 7.4 | Accessibility audit | ARIA labels, keyboard nav, screen reader testing |
| 7.5 | Error states | All error scenarios from user flows spec |
| 7.6 | Offline indicators | Feature availability indicators when offline |
| 7.7 | Data export/import | JSON export/import in settings |
| 7.8 | Performance optimization | Profile and fix any budget violations |
| 7.9 | App icon and branding | Custom icon for Electron window and taskbar |

### Pass Criteria
- [ ] First-launch onboarding guides user through setup
- [ ] All empty states show appropriate illustrations and CTAs
- [ ] Keyboard shortcuts work as documented
- [ ] WCAG AA compliance for all text contrast
- [ ] All error scenarios handled gracefully
- [ ] Export/import round-trips data correctly
- [ ] All performance budgets met

---

## Feature Implementation Status Tracker

| Feature | Gate | Status | Notes |
|---------|------|--------|-------|
| Project setup & tooling | 0A | Not started | |
| IPC types & electron-store | 0A | Done | electron-store v11 ESM, IPC channel types |
| Data format versioning | 0A | Done | dataVersion field with migration pattern |
| Design tokens CSS | 0B | Done | tokens.css with full design system |
| App shell & routing | 0B | Done | Hash-based routing, sidebar nav |
| Base components | 0B | Done | Buttons, cards, inputs, LED indicators |
| Theme switching | 0B | Done | Dark/light/system with MutationObserver |
| Settings page | 1 | Done | Full form with all sections + data management |
| MIDI setup & detection | 1 | Done | Web MIDI API via webmidi v3 |
| MIDI pad mapping | 1 | Done | TD-17 defaults, custom mapping table |
| Latency calibration | 1 | Done | 8-beat tap-along at 100 BPM |
| MIDI mock for CI | 1 | Done | navigator.requestMIDIAccess mock |
| Rudiment data bundle | 2 | Done | 40 rudiments JSON with patterns |
| Rudiment browser | 2 | Done | Category filter, detail panel, search |
| Step sequencer (static grid) | 2 | Done | CSS grid with beat labels |
| Step sequencer (cursor) | 2 | Done | Animated playback cursor |
| Step sequencer (hit overlay) | 2 | Done | Accuracy dot indicators |
| Step sequencer (subdivisions) | 2 | Done | 8th/16th note support |
| Step sequencer (interactive) | 2 | Done | Click-to-toggle steps |
| Audio engine | 2 | Done | Web Audio API drum synthesis |
| Drum synthesizer | 2 | Done | 9 drum voices with oscillator+noise |
| Reference pattern playback | 2 | Done | Pattern scheduling with look-ahead |
| Metronome | 2 | Done | Configurable BPM with accent beats |
| Accuracy engine | 2 | Done | Timing window classification |
| Practice session flow | 2 | Done | Count-in, play, stop, session tracking |
| Session summary | 2 | Done | Post-session stats with accuracy breakdown |
| Transport bar | 2 | Done | Play/stop, BPM controls, timer |
| Progress dashboard | 3 | Done | Rudiment progress + session history |
| Practice heat map | 3 | Done | Calendar heat map of practice days |
| Tempo timeline chart | 3 | Done | BPM progression over sessions |
| Home dashboard | 3 | Done | Stats, recent sessions, streak tracking |
| Video playlist CRUD | 4 | Done | Add/remove/reorder videos |
| YouTube search | 4 | Done | Google API search integration |
| YouTube embed player | 4 | Done | Iframe embed with CSP support |
| Song practice view | 4 | Done | Side-by-side video + sequencer |
| Azure OpenAI client | 5 | Done | IPC-bridged Azure OpenAI calls |
| Chat UI | 5 | Done | Streaming chat with markdown rendering |
| Lesson planner page | 5 | Done | AI-powered lesson generation |
| Conversation persistence | 5 | Done | electron-store conversation CRUD |
| Free play page | 6 | Done | 9-pad grid with MIDI + click input |
| MIDI recording | 6 | Done | Record/stop with timestamp capture |
| Recording playback | 6 | Done | Scheduled playback via setTimeout |
| Onboarding flow | 7 | Done | 5-step wizard with validation |
| Accessibility | 7 | Done | ARIA labels, skip link, sr-only, reduced motion |
| Error handling | 7 | Done | Toast notifications, API error toasts |
| Performance optimization | 7 | Done | Lazy imports, code splitting, reduced motion |
| App icon/branding | 7 | Done | SVG drum icon for Electron window |

---

## Implementation Order Rationale

```
Gate 0 (Foundation)
  ↓ Everything depends on this
Gate 1 (Settings + MIDI)
  ↓ MIDI needed for practice; settings needed for API features
Gate 2 (Rudiment Practice) ← Core feature, highest user value
  ↓ Practice data needed for progress
Gate 3 (Progress Tracking)
  ↓ Core loop complete: practice → track → improve
Gate 4 (YouTube/Videos)
  ↓ Extends practice with song play-along
Gate 5 (AI Lessons)
  ↓ Enhances learning with personalized guidance
Gate 6 (Free Play)
  ↓ Creative exploration feature
Gate 7 (Polish)
  ↓ Final refinement pass
```

Gates 4, 5, and 6 are semi-independent and could be parallelized or reordered without impact.

---

*Updated per critique in `06-implementation-plan-critique.md`. Key changes: Gate 0 split into 0A/0B, step sequencer broken into sub-tasks, audio engine added to Gate 2, MIDI CI mock added to Gate 1, data versioning added to Gate 0A.*
