# Implementation Plan Critique & Improvements

## Critique

### C1: Gate 0 is Too Large
**Issue:** Gate 0 has 10 tasks spanning project init, build tooling, design system CSS, app shell, routing, IPC types, persistence, AND theming. This is effectively two gates worth of work.
**Recommendation:** Split into Gate 0A (tooling + Electron skeleton) and Gate 0B (design system + app shell). Gate 0A pass criteria: app launches, tests run. Gate 0B: sidebar, routing, theming.

### C2: Missing Rudiment Audio Assets
**Issue:** Gate 2 mentions step sequencer and metronome but doesn't address how the user hears the rudiment pattern. Should the app play a reference audio of the rudiment before/during practice?
**Recommendation:** Add task to Gate 2: "Reference pattern audio playback" — synthesize drum sounds via Web Audio API so users can hear what the pattern should sound like before practicing.

### C3: No Automated CI/CD in Plan
**Issue:** Plan mentions TDD but no CI pipeline to enforce it. Tests could rot.
**Recommendation:** Add Gate 0 task: Set up a basic CI check (GitHub Actions or similar) running `npm run test:unit` and `npm run lint` on every commit.

### C4: Step Sequencer is Under-Estimated
**Issue:** The step sequencer is the most complex UI component (variable subdivision, playback cursor synced to audio clock, hit indicators, channel management). It's listed as one task in Gate 2.
**Recommendation:** Break step sequencer into sub-tasks: static render, playback cursor, hit overlay, velocity display, subdivision switching. Allocate dedicated effort.

### C5: No Audio Output for Practice
**Issue:** When practicing rudiments, the app only provides visual feedback. For a drum learning app, audio feedback (hearing the metronome click, hearing a reference drum sound, hearing hit sounds) is essential.
**Recommendation:** Add Web Audio API drum sound synthesis or sample playback. At minimum: metronome click + optional reference drum sounds for the pattern.

### C6: Data Migration Strategy Missing
**Issue:** Plan says "start with electron-store, migrate to SQLite if >500 sessions" but no migration path is defined.
**Recommendation:** Start with electron-store for MVP. If SQLite becomes needed, define a migration task that reads existing JSON data and writes to SQLite. Version the data format from the start.

### C7: No Testing Strategy for MIDI
**Issue:** E2e tests for MIDI require either a real device or mocking. Plan doesn't address how to test MIDI in CI where no hardware is available.
**Recommendation:** Define a MIDI mocking strategy for CI: inject a virtual MIDI source via `page.evaluate()` that simulates note events. Test the accuracy engine with deterministic timestamps in unit tests.

### C8: No Consideration for App Updates
**Issue:** No auto-update mechanism mentioned. Electron apps need a way to deliver updates.
**Recommendation:** Add as a post-Gate 7 task. Use `electron-updater` with GitHub Releases. Not critical for MVP but needed before distribution.

---

## Improvements Applied to Implementation Plan

### Improvement 1: Split Gate 0

**Gate 0A: Tooling & Electron Skeleton**
| # | Task |
|---|------|
| 0A.1 | Initialize npm project, TypeScript, ESLint |
| 0A.2 | Set up Electron with electron-vite (main, preload, renderer) |
| 0A.3 | Configure Vitest with Electron mocks |
| 0A.4 | Configure Playwright with Electron launcher |
| 0A.5 | Set up IPC channel types and preload bridge |
| 0A.6 | Set up electron-store with schema |

**Pass:** App launches a blank window. `test:unit` and `test:e2e` pass.

**Gate 0B: Design System & App Shell**
| # | Task |
|---|------|
| 0B.1 | Implement design tokens as CSS (tokens.css) |
| 0B.2 | Implement dark and light themes (theme-dark.css, theme-light.css) |
| 0B.3 | Create base HTML with CSP, font loading (Inter, JetBrains Mono, FontAwesome) |
| 0B.4 | Build sidebar navigation component |
| 0B.5 | Build page routing (simple hash-based or custom SPA router) |
| 0B.6 | Build page header and main content container |
| 0B.7 | Implement theme toggle |
| 0B.8 | Build reusable base components: Button, Input, Card, LED |

**Pass:** Full app shell with navigation, theme toggle, and styled placeholder pages.

### Improvement 2: Add Audio to Gate 2

Add to Gate 2:
| # | Task |
|---|------|
| 2.12 | Web Audio drum synthesizer | Basic kick, snare, hi-hat sounds via oscillators and noise |
| 2.13 | Reference pattern playback | Play the rudiment pattern aloud at set BPM so users hear the target |

### Improvement 3: Break Down Step Sequencer

Replace task 2.4 with:
| # | Task |
|---|------|
| 2.4a | Step sequencer: static grid rendering with channel colors |
| 2.4b | Step sequencer: playback cursor synced to BPM clock |
| 2.4c | Step sequencer: hit overlay (accuracy indicators per step) |
| 2.4d | Step sequencer: variable subdivision (8, 12, 16, 24 steps) |
| 2.4e | Step sequencer: interactive step editing (click to toggle) |

### Improvement 4: MIDI Testing Strategy

Add to Gate 1:
| # | Task |
|---|------|
| 1.10 | MIDI mock for CI testing | Create `MockMIDIInput` class that injects into Web MIDI API for Playwright tests. Simulate note events with precise timestamps. |

### Improvement 5: Data Versioning

Add to Gate 0A:
| # | Task |
|---|------|
| 0A.7 | Data format versioning | Add `dataVersion` field to electron-store schema. Define migration functions for future schema changes. |

### Improvement 6: Add Minimal Audio Engine

Add to Gate 2:
| # | Task |
|---|------|
| 2.14 | Audio engine service | Initialize AudioContext, manage audio scheduling, provide metronome and drum voice playback |

---

## Risk Mitigations Added

| Risk | Mitigation Task | Gate |
|------|-----------------|------|
| YouTube quota | Pre-curate 50+ popular drumless track IDs shipped with app | 4 |
| MIDI CI testing | MockMIDIInput for e2e tests | 1 |
| Step sequencer performance | Canvas 2D fallback renderer if DOM drops below 60fps | 2 |
| Data migration | Schema versioning from day 1 | 0A |
| Audio latency | Web Audio API scheduling (not setTimeout) for all audio | 2 |

---

## Final Gate Summary

| Gate | Name | Focus | Est. Tasks |
|------|------|-------|------------|
| 0A | Tooling & Skeleton | Electron, testing, IPC, store | 7 |
| 0B | Design System & Shell | CSS tokens, themes, sidebar, routing, base components | 8 |
| 1 | Settings & MIDI | Settings page, MIDI detection, pad mapping, calibration | 10 |
| 2 | Rudiment Practice | Browser, step sequencer, metronome, accuracy engine, audio | ~18 |
| 3 | Progress Tracking | Dashboard, heat map, charts, history | 7 |
| 4 | YouTube Integration | Playlist, search, embed, song practice | 8 |
| 5 | AI Lessons | Azure OpenAI, chat UI, streaming, persistence | 7 |
| 6 | Free Play | Kit visualization, recording, playback | 6 |
| 7 | Polish | Onboarding, a11y, errors, performance, branding | 9 |
