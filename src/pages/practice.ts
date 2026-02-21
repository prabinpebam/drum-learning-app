/**
 * Practice Page — Full practice session view with transport bar, step sequencer,
 * real-time accuracy feedback, count-in, and session summary.
 */

import rudimentsData from '../data/rudiments.json';
import {
  renderSequencer,
  updateCursor,
  hideCursor,
  setStepAccuracy,
  clearAccuracy,
  type SequencerStep,
} from '../components/step-sequencer';
import {
  PracticeEngine,
  PracticeState,
  type PracticeEngineConfig,
} from '../services/practice-engine';
import { midiService } from '../services/midi';
import { playDrumSound } from '../services/audio-engine';
import type { HitResult } from '../services/accuracy';
import type { PracticeSession } from '../types/practice';

interface Rudiment {
  id: string;
  name: string;
  category: string;
  number: number;
  difficulty: number;
  description: string;
  sticking: string;
  pattern: {
    timeSignature: number[];
    subdivision: number;
    steps: Array<Array<{ hand: string; accent: boolean; grace: boolean; flam: boolean; buzz: boolean }>>;
  };
  tempo: { startBpm: number; targetBpm: number };
}

const rudiments: Rudiment[] = rudimentsData as Rudiment[];

// --- Transport Bar ---

export interface TransportBarProps {
  bpm: number;
  isPlaying: boolean;
  timerMs?: number;
}

export function renderTransportBar(container: HTMLElement, props: TransportBarProps): void {
  container.innerHTML = `
    <div class="transport">
      <div class="transport__controls">
        <button class="transport__btn transport__btn--play" data-action="play" aria-label="Play">
          <i class="fas fa-${props.isPlaying ? 'pause' : 'play'}"></i>
        </button>
        <button class="transport__btn" data-action="stop" aria-label="Stop">
          <i class="fas fa-stop"></i>
        </button>
      </div>
      <div class="transport__bpm">
        <button class="transport__btn" data-action="bpm-down" aria-label="Decrease BPM">
          <i class="fas fa-minus"></i>
        </button>
        <span class="transport__bpm-label">BPM</span>
        <span class="transport__bpm-value">${props.bpm}</span>
        <button class="transport__btn" data-action="bpm-up" aria-label="Increase BPM">
          <i class="fas fa-plus"></i>
        </button>
      </div>
      <span class="transport__timer">${formatTimer(props.timerMs || 0)}</span>
    </div>
  `;
}

// --- Count-In Display ---

export function renderCountIn(container: HTMLElement, beatsRemaining: number): void {
  container.innerHTML = `
    <div class="count-in">
      <span class="count-in__number">${beatsRemaining > 0 ? beatsRemaining : 'GO'}</span>
    </div>
  `;
}

// --- Session Summary ---

export interface SessionSummaryProps {
  accuracy: number;
  perfect: number;
  great: number;
  good: number;
  off: number;
  misses: number;
  maxCombo: number;
  totalSteps: number;
  averageOffset: number;
  bpm: number;
  rudimentName: string;
  isNewBest: boolean;
}

export function renderSessionSummary(container: HTMLElement, props: SessionSummaryProps): void {
  const offsetLabel = props.averageOffset < 0 ? 'early' : props.averageOffset > 0 ? 'late' : 'on time';

  container.innerHTML = `
    <div class="session-summary">
      <div class="session-summary__header">
        <h2 class="session-summary__title">${props.rudimentName}</h2>
        ${props.isNewBest ? '<span class="session-summary__badge">New Best!</span>' : ''}
      </div>

      <div class="session-summary__accuracy">
        <span class="session-summary__accuracy-value">${Math.round(props.accuracy)}%</span>
        <span class="session-summary__accuracy-label">Accuracy</span>
      </div>

      <div class="session-summary__breakdown">
        <div class="session-summary__rating session-summary__rating--perfect">
          <span class="session-summary__rating-count">${props.perfect}</span>
          <span class="session-summary__rating-label">Perfect</span>
        </div>
        <div class="session-summary__rating session-summary__rating--great">
          <span class="session-summary__rating-count">${props.great}</span>
          <span class="session-summary__rating-label">Great</span>
        </div>
        <div class="session-summary__rating session-summary__rating--good">
          <span class="session-summary__rating-count">${props.good}</span>
          <span class="session-summary__rating-label">Good</span>
        </div>
        <div class="session-summary__rating session-summary__rating--off">
          <span class="session-summary__rating-count">${props.off}</span>
          <span class="session-summary__rating-label">Off</span>
        </div>
        <div class="session-summary__rating session-summary__rating--miss">
          <span class="session-summary__rating-count">${props.misses}</span>
          <span class="session-summary__rating-label">Miss</span>
        </div>
      </div>

      <div class="session-summary__stats">
        <div class="session-summary__stat">
          <span class="session-summary__stat-value">${props.maxCombo}</span>
          <span class="session-summary__stat-label">Max Combo</span>
        </div>
        <div class="session-summary__stat">
          <span class="session-summary__stat-value">${props.bpm}</span>
          <span class="session-summary__stat-label">BPM</span>
        </div>
        <div class="session-summary__stat">
          <span class="session-summary__stat-value">${Math.abs(Math.round(props.averageOffset))}ms</span>
          <span class="session-summary__stat-label">${offsetLabel}</span>
        </div>
      </div>

      <div class="session-summary__actions">
        <button class="btn btn--primary" data-action="retry">
          <i class="fas fa-redo"></i> Try Again
        </button>
        <button class="btn btn--secondary" data-action="back">
          <i class="fas fa-arrow-left"></i> Back to Rudiments
        </button>
      </div>
    </div>
  `;
}

// --- Timer Formatting ---

export function formatTimer(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

// --- Accuracy Pop-up ---

function showAccuracyPop(rating: string): void {
  const existing = document.querySelector('.accuracy-indicator');
  if (existing) existing.remove();

  const el = document.createElement('div');
  el.className = `accuracy-indicator accuracy-indicator--${rating}`;
  el.textContent = rating;

  // Position near center-top of the sequencer
  const sequencer = document.querySelector('.sequencer');
  if (sequencer) {
    const rect = sequencer.getBoundingClientRect();
    el.style.left = `${rect.left + rect.width / 2}px`;
    el.style.top = `${rect.top - 10}px`;
  }

  document.body.appendChild(el);
  setTimeout(() => el.remove(), 600);
}

// --- Main Practice Page ---

let engine: PracticeEngine | null = null;
let timerInterval: number | null = null;
let unsubMidi: (() => void) | null = null;

export function renderPracticePage(container: HTMLElement, rudimentId: string): void {
  const rudiment = rudiments.find((r) => r.id === rudimentId);

  if (!rudiment) {
    container.innerHTML = `
      <div class="placeholder-page">
        <p class="placeholder-page__text">Rudiment not found: ${rudimentId}</p>
        <button class="btn btn--secondary" onclick="window.location.hash='rudiments'">
          Back to Rudiments
        </button>
      </div>
    `;
    return;
  }

  // Cleanup previous session
  cleanup();

  // Build active step indices
  const activeStepIndices: number[] = [];
  rudiment.pattern.steps.forEach((stepNotes, i) => {
    if (stepNotes.length > 0) activeStepIndices.push(i);
  });

  // Create engine
  engine = new PracticeEngine();
  engine.configure({
    rudimentId: rudiment.id,
    rudimentName: rudiment.name,
    bpm: rudiment.tempo.startBpm,
    subdivision: rudiment.pattern.subdivision,
    beatsPerBar: rudiment.pattern.timeSignature[0],
    activeStepIndices,
    timingPreset: 'beginner',
    countInBars: 1,
  });

  // Render page structure
  container.innerHTML = `
    <div class="practice" data-testid="page-practice">
      <div class="practice__header">
        <button class="btn btn--ghost practice__back-btn" id="practice-back">
          <i class="fas fa-arrow-left"></i>
        </button>
        <h2 class="practice__title">
          <span class="practice__number">#${rudiment.number}</span>
          ${rudiment.name}
        </h2>
        <span class="practice__difficulty">${'●'.repeat(rudiment.difficulty)}${'○'.repeat(3 - rudiment.difficulty)}</span>
      </div>

      <div id="practice-transport"></div>

      <div id="practice-count-in" class="practice__count-in" style="display: none;"></div>

      <div id="practice-sequencer" class="practice__sequencer"></div>

      <div id="practice-live-stats" class="practice__live-stats">
        <div class="practice-stats">
          <div class="practice-stats__item">
            <span class="practice-stats__value" id="stat-accuracy">0%</span>
            <span class="practice-stats__label">Accuracy</span>
          </div>
          <div class="practice-stats__item">
            <span class="practice-stats__value" id="stat-combo">0</span>
            <span class="practice-stats__label">Combo</span>
          </div>
          <div class="practice-stats__item">
            <span class="practice-stats__value" id="stat-hits">0/0</span>
            <span class="practice-stats__label">Hits</span>
          </div>
        </div>
      </div>

      <div id="practice-summary" style="display: none;"></div>
    </div>
  `;

  // Render sub-components
  const seqContainer = document.getElementById('practice-sequencer');
  if (seqContainer) {
    const steps: SequencerStep[] = rudiment.pattern.steps.map((stepNotes) => {
      if (stepNotes.length === 0) return { active: false };
      const mainNote = stepNotes.find((n) => !n.grace) || stepNotes[0];
      return {
        active: true,
        hand: mainNote.hand as 'R' | 'L',
        accent: mainNote.accent,
        flam: mainNote.flam,
        buzz: mainNote.buzz,
        grace: mainNote.grace,
      };
    });

    renderSequencer(seqContainer, {
      subdivision: rudiment.pattern.subdivision,
      beatsPerBar: rudiment.pattern.timeSignature[0],
      steps,
      showAccuracy: true,
    });
  }

  renderTransportBar(
    document.getElementById('practice-transport')!,
    { bpm: rudiment.tempo.startBpm, isPlaying: false },
  );

  // Wire up engine events
  wireEngineEvents(rudiment);

  // Wire up transport controls
  wireTransportControls(rudiment);

  // Wire up back button
  document.getElementById('practice-back')?.addEventListener('click', () => {
    cleanup();
    window.location.hash = 'rudiments';
  });

  // Wire up MIDI input
  wireMidiInput();
}

function wireEngineEvents(rudiment: Rudiment): void {
  if (!engine) return;

  engine.onStateChange((state) => {
    const countInEl = document.getElementById('practice-count-in');
    const summaryEl = document.getElementById('practice-summary');
    const liveStatsEl = document.getElementById('practice-live-stats');
    const seqEl = document.getElementById('practice-sequencer');

    if (state === PracticeState.CountIn) {
      if (countInEl) {
        countInEl.style.display = 'flex';
        renderCountIn(countInEl, engine!.getCountInBeats());
      }
    } else if (state === PracticeState.Playing) {
      if (countInEl) countInEl.style.display = 'none';
      if (liveStatsEl) liveStatsEl.style.display = '';
      startTimer();
    } else if (state === PracticeState.Idle) {
      if (countInEl) countInEl.style.display = 'none';
      stopTimer();
    }

    updateTransportDisplay();
  });

  engine.onCountIn((beatsRemaining) => {
    const countInEl = document.getElementById('practice-count-in');
    if (countInEl) renderCountIn(countInEl, beatsRemaining);
  });

  engine.onStep((stepIndex) => {
    const seqEl = document.getElementById('practice-sequencer');
    if (seqEl) updateCursor(seqEl, stepIndex);
  });

  engine.onHit((result: HitResult) => {
    // Update step accuracy indicator
    if (result.stepIndex >= 0) {
      const seqEl = document.getElementById('practice-sequencer');
      if (seqEl) setStepAccuracy(seqEl, result.stepIndex, result.rating);
    }

    // Show floating accuracy popup
    showAccuracyPop(result.rating);

    // Play drum sound for feedback
    playDrumSound('snare');

    // Update live stats
    updateLiveStats();
  });
}

function wireTransportControls(rudiment: Rudiment): void {
  const transportEl = document.getElementById('practice-transport');
  if (!transportEl) return;

  transportEl.addEventListener('click', (e) => {
    const target = (e.target as HTMLElement).closest('[data-action]') as HTMLElement;
    if (!target || !engine) return;

    const action = target.dataset.action;

    switch (action) {
      case 'play': {
        if (engine.getState() === PracticeState.Idle) {
          clearSequencerAccuracy();
          engine.start();
        } else {
          const session = engine.stop();
          if (session) showSummary(session, rudiment);
        }
        updateTransportDisplay();
        break;
      }
      case 'stop': {
        const session = engine.stop();
        if (session) showSummary(session, rudiment);
        updateTransportDisplay();
        const seqEl = document.getElementById('practice-sequencer');
        if (seqEl) hideCursor(seqEl);
        break;
      }
      case 'bpm-up': {
        const config = engine.getConfig();
        if (config) {
          engine.setBpm(config.bpm + 5);
          updateTransportDisplay();
        }
        break;
      }
      case 'bpm-down': {
        const config = engine.getConfig();
        if (config) {
          engine.setBpm(config.bpm - 5);
          updateTransportDisplay();
        }
        break;
      }
    }
  });
}

function wireMidiInput(): void {
  if (unsubMidi) unsubMidi();

  unsubMidi = midiService.onNote((event) => {
    if (!engine || engine.getState() !== PracticeState.Playing) return;
    engine.processHit(event.timestamp || Date.now(), event.note, event.velocity);
  });
}

function updateTransportDisplay(): void {
  if (!engine) return;
  const config = engine.getConfig();
  const transportEl = document.getElementById('practice-transport');
  if (transportEl && config) {
    renderTransportBar(transportEl, {
      bpm: config.bpm,
      isPlaying: engine.getState() === PracticeState.Playing || engine.getState() === PracticeState.CountIn,
    });
    // Re-wire controls after re-render
    wireTransportControlsReattach();
  }
}

function wireTransportControlsReattach(): void {
  // Transport controls are delegated via event listener on #practice-transport,
  // so no re-wiring needed since we use event delegation.
}

function updateLiveStats(): void {
  if (!engine) return;
  const stats = engine.getStats();

  const accEl = document.getElementById('stat-accuracy');
  const comboEl = document.getElementById('stat-combo');
  const hitsEl = document.getElementById('stat-hits');

  if (accEl) accEl.textContent = `${Math.round(stats.accuracy)}%`;
  if (comboEl) comboEl.textContent = String(stats.combo);
  if (hitsEl) hitsEl.textContent = `${stats.hits}/${stats.totalSteps}`;
}

function clearSequencerAccuracy(): void {
  const seqEl = document.getElementById('practice-sequencer');
  if (seqEl) clearAccuracy(seqEl);
}

async function showSummary(session: PracticeSession, rudiment: Rudiment): Promise<void> {
  const summaryEl = document.getElementById('practice-summary');
  const liveStatsEl = document.getElementById('practice-live-stats');

  if (!summaryEl) return;

  // Check if new best
  let isNewBest = false;
  try {
    const progress = await window.electronAPI.getRudimentProgress(rudiment.id);
    if (!progress || session.accuracy > progress.bestAccuracy) {
      isNewBest = true;
    }
  } catch {
    // Ignore errors checking progress
  }

  // Save session
  try {
    await window.electronAPI.savePracticeSession(session);
  } catch {
    // Ignore save errors for now
  }

  if (liveStatsEl) liveStatsEl.style.display = 'none';
  summaryEl.style.display = '';

  renderSessionSummary(summaryEl, {
    accuracy: session.accuracy,
    perfect: session.perfect,
    great: session.great,
    good: session.good,
    off: session.off,
    misses: session.misses,
    maxCombo: session.maxCombo,
    totalSteps: session.totalSteps,
    averageOffset: session.averageOffset,
    bpm: session.bpm,
    rudimentName: session.rudimentName,
    isNewBest,
  });

  // Wire summary actions
  summaryEl.querySelector('[data-action="retry"]')?.addEventListener('click', () => {
    summaryEl.style.display = 'none';
    if (liveStatsEl) liveStatsEl.style.display = '';
    clearSequencerAccuracy();
    const seqEl = document.getElementById('practice-sequencer');
    if (seqEl) hideCursor(seqEl);
  });

  summaryEl.querySelector('[data-action="back"]')?.addEventListener('click', () => {
    cleanup();
    window.location.hash = 'rudiments';
  });
}

// --- Timer ---

let timerStartMs = 0;

function startTimer(): void {
  timerStartMs = Date.now();
  stopTimer();
  timerInterval = window.setInterval(() => {
    const elapsed = Date.now() - timerStartMs;
    const timerEl = document.querySelector('.transport__timer');
    if (timerEl) timerEl.textContent = formatTimer(elapsed);
  }, 200);
}

function stopTimer(): void {
  if (timerInterval !== null) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

// --- Cleanup ---

function cleanup(): void {
  if (engine) {
    engine.stop();
    engine = null;
  }
  stopTimer();
  if (unsubMidi) {
    unsubMidi();
    unsubMidi = null;
  }
}
