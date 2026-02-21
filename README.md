# DrumFlow

A desktop drum learning application built with Electron. Practice rudiments with real-time MIDI feedback, get AI-powered lesson plans, and play along with YouTube videos.

## Features

- **Rudiment Practice** — Browse all 40 PAS rudiments, practice with a metronome, and get real-time accuracy feedback on your MIDI drum kit
- **MIDI Integration** — Connect your Roland TD-17 (or any MIDI drum kit) via USB for live pad detection and velocity tracking
- **AI Lesson Planning** — Chat with an Azure OpenAI-powered drum teacher for personalized practice plans and technique advice
- **YouTube Videos** — Search, save, and play along with drum tutorial videos
- **Progress Tracking** — View practice history, rudiment progress, accuracy trends, and streak tracking
- **Free Play** — Open-ended drumming with a visual drum kit, hit counters, recording, and optional metronome
- **Dark/Light Themes** — FL Studio-inspired UI with full dark and light theme support
- **Keyboard Shortcuts** — Quick navigation with number keys (1-8) and Shift+? for help overlay
- **Data Export/Import** — Full data backup and restore via JSON export
- **Onboarding** — First-run wizard to set experience level and goals
- **Accessibility** — Skip links, ARIA labels, reduced motion support, focus management

## Requirements

- Node.js 18+
- A MIDI drum kit (optional, for practice mode)
- Azure OpenAI API credentials (optional, for AI lessons)
- Google API key (optional, for YouTube search)

## Getting Started

```bash
# Install dependencies
npm install

# Start development mode
npm run dev

# Run tests
npm test
```

## Development

```bash
# Unit tests (Vitest)
npm run test:unit

# Unit tests in watch mode
npm run test:unit:watch

# E2e tests (Playwright + Electron)
npm run test:e2e

# Type checking
npm run typecheck

# Linting
npm run lint

# Production build
npm run build
```

## Configuration

All settings are configured in the app's Settings page:

- **Azure OpenAI** — Endpoint, API key, deployment name, and model
- **Google API** — API key for YouTube Data API v3 search
- **MIDI** — Device selection and pad mapping
- **Practice** — Default BPM, timing difficulty, count-in bars

## Architecture

```
electron/              Main process
  main.ts              App entry, window creation, CSP
  preload.ts           Context bridge (IPC to renderer)
  ipc/                 IPC handlers (settings, practice, videos, lessons)
  services/            Stores (electron-store), AI client

src/                   Renderer process
  main.ts              Router, navigation, theme management
  pages/               Page modules (dashboard, practice, rudiments, etc.)
  services/            Accuracy engine, metronome, audio engine, MIDI, practice engine, keyboard shortcuts
  components/          Step sequencer, toast notifications, empty states, shortcuts overlay
  styles/              CSS (tokens, themes, pages, components)
  types/               TypeScript type definitions
  data/                Rudiments JSON (all 40 PAS rudiments)

tests/
  unit/                Vitest unit tests
  e2e/                 Playwright e2e tests with Electron fixture
```

## Tech Stack

- **Electron** with electron-vite for build tooling
- **Vitest** for unit testing, **Playwright** for e2e testing
- **Web MIDI API** via webmidi v3 for drum kit input
- **Web Audio API** for metronome and synthesized drum sounds
- **Azure OpenAI** for AI lesson planning with streaming responses
- **YouTube IFrame API** for video embedding
- **electron-store** for persistent settings and practice data
- **CSS design tokens** for consistent theming

## License

ISC
