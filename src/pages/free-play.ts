/**
 * Free Play Page — Open-ended drumming with visual feedback.
 */

import { midiService, type MidiNoteEvent } from '../services/midi';
import { playDrumSound } from '../services/audio-engine';
import { metronome } from '../services/metronome';

interface DrumPad {
  id: string;
  label: string;
  note: number;
  hitCount: number;
}

interface RecordedEvent {
  padId: string;
  timestamp: number; // ms relative to recording start
  velocity: number;
}

const DRUM_PADS: DrumPad[] = [
  { id: 'crash1', label: 'Crash L', note: 49, hitCount: 0 },
  { id: 'hihat', label: 'Hi-Hat', note: 42, hitCount: 0 },
  { id: 'crash2', label: 'Crash R', note: 57, hitCount: 0 },
  { id: 'tom1', label: 'Tom 1', note: 48, hitCount: 0 },
  { id: 'tom2', label: 'Tom 2', note: 45, hitCount: 0 },
  { id: 'ride', label: 'Ride', note: 51, hitCount: 0 },
  { id: 'snare', label: 'Snare', note: 38, hitCount: 0 },
  { id: 'tom3', label: 'Tom 3', note: 43, hitCount: 0 },
  { id: 'kick', label: 'Kick', note: 36, hitCount: 0 },
];

let unsubMidi: (() => void) | null = null;
let isMetronomeOn = false;
let totalHits = 0;
let sessionStartTime = 0;
let statsInterval: number | null = null;

// Recording & playback state
let isRecording = false;
let recordedEvents: RecordedEvent[] = [];
let recordingStartTime = 0;
let isPlayingBack = false;
let playbackTimeouts: number[] = [];

/**
 * Format a recording duration in milliseconds to a human-readable string.
 * E.g. 1500 → "1.5s", 0 → "0.0s"
 */
export function formatRecordingDuration(ms: number): string {
  const seconds = Math.round(ms / 100) / 10;
  return `${seconds.toFixed(1)}s`;
}

export function renderFreePlayPage(container: HTMLElement): void {
  totalHits = 0;
  sessionStartTime = Date.now();
  DRUM_PADS.forEach((p) => (p.hitCount = 0));

  container.innerHTML = `
    <div class="free-play" data-testid="page-free-play">
      <div class="free-play__controls">
        <button class="btn btn--secondary" id="fp-metronome-toggle">
          <i class="fas fa-clock"></i> Metronome: OFF
        </button>
        <div class="free-play__bpm" id="fp-bpm-controls" style="display: none;">
          <button class="transport__btn" data-action="fp-bpm-down"><i class="fas fa-minus"></i></button>
          <span class="transport__bpm-value" id="fp-bpm">80</span>
          <span class="transport__bpm-label">BPM</span>
          <button class="transport__btn" data-action="fp-bpm-up"><i class="fas fa-plus"></i></button>
        </div>
      </div>

      <!-- Recording Controls -->
      <div class="free-play__recording-controls">
        <button class="btn btn--secondary" id="fp-record-btn">
          <i class="fas fa-circle"></i> Record
        </button>
        <button class="btn btn--secondary" id="fp-playback-btn" disabled>
          <i class="fas fa-play"></i> Play
        </button>
        <button class="btn btn--ghost" id="fp-clear-btn" disabled>
          <i class="fas fa-trash"></i> Clear
        </button>
        <span class="free-play__recording-status" id="fp-recording-status"></span>
      </div>

      <!-- Drum Kit Visualization -->
      <div class="free-play__kit" id="drum-kit">
        ${DRUM_PADS.map((pad) => `
          <button class="free-play__pad free-play__pad--${pad.id}" data-pad="${pad.id}" data-note="${pad.note}">
            <span class="free-play__pad-label">${pad.label}</span>
            <span class="free-play__pad-count" id="pad-count-${pad.id}">0</span>
          </button>
        `).join('')}
      </div>

      <!-- Live Stats -->
      <div class="free-play__stats">
        <div class="practice-stats__item">
          <span class="practice-stats__value" id="fp-total-hits">0</span>
          <span class="practice-stats__label">Hits</span>
        </div>
        <div class="practice-stats__item">
          <span class="practice-stats__value" id="fp-hits-per-min">0</span>
          <span class="practice-stats__label">Hits/Min</span>
        </div>
        <div class="practice-stats__item">
          <span class="practice-stats__value" id="fp-last-pad">—</span>
          <span class="practice-stats__label">Last Pad</span>
        </div>
      </div>
    </div>
  `;

  wireControls();
  wireMidi();
  startStatsUpdate();
}

function wireControls(): void {
  // Metronome toggle
  document.getElementById('fp-metronome-toggle')?.addEventListener('click', () => {
    isMetronomeOn = !isMetronomeOn;
    const btn = document.getElementById('fp-metronome-toggle');
    const bpmControls = document.getElementById('fp-bpm-controls');

    if (isMetronomeOn) {
      metronome.start({ bpm: 80, beatsPerBar: 4 });
      if (btn) btn.innerHTML = '<i class="fas fa-clock"></i> Metronome: ON';
      if (bpmControls) bpmControls.style.display = 'flex';
    } else {
      metronome.stop();
      if (btn) btn.innerHTML = '<i class="fas fa-clock"></i> Metronome: OFF';
      if (bpmControls) bpmControls.style.display = 'none';
    }
  });

  // BPM controls
  document.querySelector('[data-action="fp-bpm-up"]')?.addEventListener('click', () => {
    const current = metronome.getBpm();
    metronome.setBpm(current + 5);
    updateBpmDisplay();
  });

  document.querySelector('[data-action="fp-bpm-down"]')?.addEventListener('click', () => {
    const current = metronome.getBpm();
    metronome.setBpm(current - 5);
    updateBpmDisplay();
  });

  // Click-to-play pads (mouse/keyboard fallback)
  document.querySelectorAll('.free-play__pad').forEach((pad) => {
    pad.addEventListener('click', () => {
      const padId = (pad as HTMLElement).dataset.pad;
      if (padId) {
        handlePadHit(padId);
        flashPad(padId);
      }
    });
  });

  // Recording controls
  const recordBtn = document.getElementById('fp-record-btn');
  const playbackBtn = document.getElementById('fp-playback-btn');
  const clearBtn = document.getElementById('fp-clear-btn');
  const statusEl = document.getElementById('fp-recording-status');

  recordBtn?.addEventListener('click', () => {
    if (!isRecording) {
      // Start recording
      isRecording = true;
      recordedEvents = [];
      recordingStartTime = Date.now();
      if (recordBtn) {
        recordBtn.innerHTML = '<i class="fas fa-stop"></i> Stop';
        recordBtn.classList.add('btn--danger');
      }
      if (playbackBtn) (playbackBtn as HTMLButtonElement).disabled = true;
      if (clearBtn) (clearBtn as HTMLButtonElement).disabled = true;
      if (statusEl) {
        statusEl.innerHTML = '<span class="free-play__recording-indicator"><i class="fas fa-circle"></i></span> Recording...';
      }
    } else {
      // Stop recording
      isRecording = false;
      if (recordBtn) {
        recordBtn.innerHTML = '<i class="fas fa-circle"></i> Record';
        recordBtn.classList.remove('btn--danger');
      }
      if (playbackBtn) (playbackBtn as HTMLButtonElement).disabled = recordedEvents.length === 0;
      if (clearBtn) (clearBtn as HTMLButtonElement).disabled = recordedEvents.length === 0;
      if (statusEl) {
        statusEl.textContent = `${recordedEvents.length} events recorded`;
      }
    }
  });

  playbackBtn?.addEventListener('click', () => {
    startPlayback();
  });

  clearBtn?.addEventListener('click', () => {
    stopPlayback();
    recordedEvents = [];
    if (playbackBtn) (playbackBtn as HTMLButtonElement).disabled = true;
    if (clearBtn) (clearBtn as HTMLButtonElement).disabled = true;
    if (statusEl) statusEl.textContent = '';
  });
}

function wireMidi(): void {
  if (unsubMidi) unsubMidi();

  // Build a reverse note-to-pad map
  const noteMap = new Map<number, string>();
  DRUM_PADS.forEach((pad) => noteMap.set(pad.note, pad.id));

  unsubMidi = midiService.onNote((event: MidiNoteEvent) => {
    const padId = event.pad || noteMap.get(event.note);
    if (padId) {
      handlePadHit(padId);
      flashPad(padId);
    }
  });
}

function handlePadHit(padId: string): void {
  totalHits++;
  const pad = DRUM_PADS.find((p) => p.id === padId);
  if (pad) pad.hitCount++;

  // Record event if recording
  if (isRecording) {
    recordedEvents.push({
      padId,
      timestamp: Date.now() - recordingStartTime,
      velocity: 127,
    });
  }

  // Play sound
  playDrumSound(padId);

  // Update displays
  const totalEl = document.getElementById('fp-total-hits');
  if (totalEl) totalEl.textContent = String(totalHits);

  const countEl = document.getElementById(`pad-count-${padId}`);
  if (countEl && pad) countEl.textContent = String(pad.hitCount);

  const lastPadEl = document.getElementById('fp-last-pad');
  if (lastPadEl && pad) lastPadEl.textContent = pad.label;
}

function flashPad(padId: string): void {
  const padEl = document.querySelector(`[data-pad="${padId}"]`);
  if (!padEl) return;

  padEl.classList.add('free-play__pad--hit');
  setTimeout(() => padEl.classList.remove('free-play__pad--hit'), 150);
}

function updateBpmDisplay(): void {
  const bpmEl = document.getElementById('fp-bpm');
  if (bpmEl) bpmEl.textContent = String(metronome.getBpm());
}

function startStatsUpdate(): void {
  if (statsInterval) clearInterval(statsInterval);
  statsInterval = window.setInterval(() => {
    const elapsed = (Date.now() - sessionStartTime) / 60000; // minutes
    const hitsPerMin = elapsed > 0 ? Math.round(totalHits / elapsed) : 0;
    const hpmEl = document.getElementById('fp-hits-per-min');
    if (hpmEl) hpmEl.textContent = String(hitsPerMin);
  }, 1000);
}

function startPlayback(): void {
  if (recordedEvents.length === 0 || isPlayingBack) return;
  isPlayingBack = true;

  const playbackBtn = document.getElementById('fp-playback-btn');
  const statusEl = document.getElementById('fp-recording-status');

  if (playbackBtn) (playbackBtn as HTMLButtonElement).disabled = true;
  if (statusEl) statusEl.textContent = 'Playing...';

  // Schedule all recorded events
  recordedEvents.forEach((event) => {
    const timeoutId = window.setTimeout(() => {
      flashPad(event.padId);
      playDrumSound(event.padId);
    }, event.timestamp);
    playbackTimeouts.push(timeoutId);
  });

  // Schedule end-of-playback reset
  const lastTimestamp = recordedEvents[recordedEvents.length - 1]?.timestamp ?? 0;
  const endTimeout = window.setTimeout(() => {
    isPlayingBack = false;
    playbackTimeouts = [];
    if (playbackBtn) (playbackBtn as HTMLButtonElement).disabled = false;
    if (statusEl) statusEl.textContent = `${recordedEvents.length} events recorded`;
  }, lastTimestamp + 100);
  playbackTimeouts.push(endTimeout);
}

function stopPlayback(): void {
  playbackTimeouts.forEach(clearTimeout);
  playbackTimeouts = [];
  isPlayingBack = false;

  const playbackBtn = document.getElementById('fp-playback-btn');
  if (playbackBtn) (playbackBtn as HTMLButtonElement).disabled = false;
}

export function cleanupFreePlay(): void {
  stopPlayback();
  if (unsubMidi) {
    unsubMidi();
    unsubMidi = null;
  }
  if (statsInterval) {
    clearInterval(statsInterval);
    statsInterval = null;
  }
  if (isMetronomeOn) {
    metronome.stop();
    isMetronomeOn = false;
  }
}
