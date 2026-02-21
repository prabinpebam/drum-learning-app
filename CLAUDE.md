# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

DrumFlow — A drum learning Electron app for beginners. Features include LLM-powered lesson planning, curated YouTube videos, rudiment practice with accuracy tracking, MIDI integration (Roland TD-17), and an FL Studio-inspired UI with dark/light themes.

## Commands

- `npm run dev` — Launch dev mode with hot reload
- `npm run build` — Production build (main + preload + renderer)
- `npx vitest run` — Run all unit tests (231 tests, 25 files)
- `npx vitest run tests/unit/renderer/accuracy-engine.test.ts` — Run single test file
- `npx playwright test` — Run all e2e tests (75 tests)
- `npx playwright test tests/e2e/specs/practice.spec.ts` — Run single e2e spec

## Architecture

- **electron/** — Main process: `main.ts`, `preload.ts`, `ipc/` handlers, `services/` (stores, AI client)
- **src/** — Renderer: `main.ts` (router), `pages/` (dashboard, practice, rudiments, settings, free-play, lessons, videos, progress, midi-setup, onboarding), `services/` (accuracy, metronome, audio-engine, midi, practice-engine, keyboard-shortcuts), `components/` (step-sequencer, shortcuts-overlay, empty-states, toast), `styles/` (CSS with design tokens), `types/`
- **Three electron-store instances**: settings (`drum-learning-app`), practice data (`drum-learning-app-practice`), videos (`drum-learning-app-videos`)

## Key Patterns

- **Page modules**: Each page exports `renderXxxPage(container: HTMLElement)`, registered in `src/main.ts` `pageRenderers` map
- **Hash routing**: `navigateTo(pageId)` handles both flat pages and `practice/{rudimentId}` routes
- **IPC**: Types in `src/types/ipc-channels.ts`, handlers in `electron/ipc/`, bridge in `electron/preload.ts`, types in `src/types/electron-api.d.ts`
- **electron-store v11 is ESM-only**: Must be excluded from externalization (`externalizeDepsPlugin({ exclude: ['electron-store'] })`)
- **Test isolation**: E2e tests use `DRUMFLOW_TEST_DATA_DIR` env var for clean store state per test
- **Onboarding**: `init()` in `main.ts` checks `settings.general.onboardingComplete`; if false, shows onboarding wizard before `setupPostOnboarding()` runs (nav, hashchange, keyboard shortcuts)
- **Keyboard shortcuts**: Managed by `KeyboardShortcutManager` singleton; ignores input/textarea/select focus
- **Toast notifications**: `showToast()` from `src/components/toast.ts` for error/warning/success/info messages
- **Offline indicators**: `navigator.onLine` + online/offline events; lessons and videos pages marked as online-required

## Testing

- Strict TDD — Vitest for unit tests, Playwright for e2e
- No DOM mocking in e2e — test the real built app (`npm run build` before e2e)
- electron-store mock: Use inline `vi.mock('electron-store', () => { ... })` with backingStore inside factory (avoid temporal dead zone from vi.mock hoisting)
- E2e fixture: `mainWindow` auto-dismisses onboarding; `rawWindow` does not (for onboarding tests)

## Design System

- All styles use CSS design tokens from `tokens.css` — never hardcode values
- Dark/light themes via `data-theme` attribute and `theme-dark.css`/`theme-light.css`
- FontAwesome icons via CDN (`<i class="fas fa-icon">`)

## Implementation Status

All gates (0A, 0B, 1-7) are complete. See `documentation/specs/05-implementation-plan.md` for the full tracker.
