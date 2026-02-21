/**
 * MIDI Setup Page — Device selection, pad mapping, test mode,
 * MIDI Learn (Gate 1.6), and Latency Calibration (Gate 1.9).
 */

import { midiService, type MidiNoteEvent, type MidiCCEvent } from '../services/midi';
import { metronome } from '../services/metronome';

/**
 * Pure function: calculate average latency offset from timing diffs.
 * Returns 0 for empty input, otherwise rounds to nearest integer.
 */
export function calculateLatencyOffset(diffs: number[]): number {
  if (diffs.length === 0) return 0;
  const sum = diffs.reduce((acc, d) => acc + d, 0);
  return Math.round(sum / diffs.length);
}

/* ---- MIDI Learn state ---- */
let midiLearnActive = false;
let midiLearnPadName: string | null = null;
let midiLearnZone: string | null = null;
let midiLearnUnsubscribe: (() => void) | null = null;

/* ---- Latency Calibration state ---- */
let calibrationRunning = false;
let calibrationBeatTimes: number[] = [];
let calibrationHitDiffs: number[] = [];
let calibrationBeatCount = 0;
let calibrationUnsubNote: (() => void) | null = null;

export function renderMidiSetupPage(container: HTMLElement): void {
  container.innerHTML = `
    <div class="midi-setup" data-testid="page-midi-setup">
      <!-- Connection Section -->
      <section class="card midi-setup__section">
        <h2 class="midi-setup__section-title">
          <i class="fas fa-plug"></i> MIDI Connection
        </h2>
        <div class="midi-setup__connection">
          <div id="midi-status-msg" class="midi-setup__status">
            Initializing MIDI...
          </div>
          <button id="midi-enable-btn" class="btn btn--primary">
            <i class="fas fa-power-off"></i> Enable MIDI
          </button>
        </div>
        <div id="midi-device-list" class="midi-setup__devices"></div>
      </section>

      <!-- Test Mode Section -->
      <section class="card midi-setup__section">
        <h2 class="midi-setup__section-title">
          <i class="fas fa-drum"></i> MIDI Test Mode
        </h2>
        <p class="midi-setup__hint">Hit your drum pads to see them light up here.</p>
        <div id="midi-test-display" class="midi-setup__test-display">
          <div class="midi-setup__last-hit" id="midi-last-hit">
            <span class="midi-setup__last-hit-label">Last Hit</span>
            <span class="midi-setup__last-hit-pad" id="midi-hit-pad">—</span>
            <span class="midi-setup__last-hit-details" id="midi-hit-details"></span>
          </div>
          <div class="midi-setup__drum-grid" id="drum-grid">
            <div class="midi-setup__drum-pad" data-pad="kick">Kick</div>
            <div class="midi-setup__drum-pad" data-pad="snare">Snare</div>
            <div class="midi-setup__drum-pad" data-pad="hihat">Hi-Hat</div>
            <div class="midi-setup__drum-pad" data-pad="tom1">Tom 1</div>
            <div class="midi-setup__drum-pad" data-pad="tom2">Tom 2</div>
            <div class="midi-setup__drum-pad" data-pad="tom3">Tom 3</div>
            <div class="midi-setup__drum-pad" data-pad="crash1">Crash 1</div>
            <div class="midi-setup__drum-pad" data-pad="crash2">Crash 2</div>
            <div class="midi-setup__drum-pad" data-pad="ride">Ride</div>
          </div>
          <div class="midi-setup__hihat-state">
            <span>Hi-Hat Pedal:</span>
            <span id="hihat-state" class="midi-setup__hihat-value">—</span>
          </div>
        </div>
      </section>

      <!-- Pad Mapping Section -->
      <section class="card midi-setup__section">
        <h2 class="midi-setup__section-title">
          <i class="fas fa-table-cells"></i> Pad Mapping
        </h2>
        <p class="midi-setup__hint">Current pad map (TD-17 defaults). Click Learn to assign a MIDI note to a pad.</p>
        <div id="pad-map-table" class="midi-setup__pad-map"></div>
      </section>

      <!-- Latency Calibration Section -->
      <section class="card midi-setup__section">
        <h2 class="midi-setup__section-title">
          <i class="fas fa-stopwatch"></i> Latency Calibration
        </h2>
        <p class="midi-setup__hint">Tap along with the metronome to measure and compensate for MIDI latency.</p>
        <div id="calibration-area" class="midi-setup__calibration">
          <button id="calibration-start-btn" class="btn btn--primary">
            <i class="fas fa-play"></i> Start Calibration
          </button>
          <div id="calibration-progress" style="display:none;"></div>
          <div id="calibration-result" style="display:none;"></div>
        </div>
      </section>
    </div>
  `;

  initMidiSetupPage();
}

let cleanupFns: (() => void)[] = [];

async function initMidiSetupPage(): Promise<void> {
  // Clean up previous listeners
  cleanupFns.forEach((fn) => fn());
  cleanupFns = [];

  // Reset MIDI Learn state
  cancelMidiLearn();

  // Reset calibration state
  stopCalibration();

  const settings = await window.electronAPI.getSettings();
  midiService.setPadMap(settings.midi.padMap);

  renderPadMapTable(settings.midi.padMap);

  const enableBtn = document.getElementById('midi-enable-btn');
  enableBtn?.addEventListener('click', handleEnableMidi);

  // Wire up calibration
  const calibStartBtn = document.getElementById('calibration-start-btn');
  calibStartBtn?.addEventListener('click', startCalibration);

  // If already enabled, show current state
  if (midiService.isEnabled()) {
    updateDeviceList();
    updateStatusMessage();
    setupTestMode(settings.midi.hihatPedalCC);
  }

  // Listen for connection changes
  const unsubConnect = midiService.onConnectionChange((connected, devices) => {
    updateDeviceList();
    updateStatusMessage();
    updateSidebarLed(connected);
  });
  cleanupFns.push(unsubConnect);
}

async function handleEnableMidi(): Promise<void> {
  const statusMsg = document.getElementById('midi-status-msg');
  const enableBtn = document.getElementById('midi-enable-btn');

  if (statusMsg) statusMsg.textContent = 'Requesting MIDI access...';

  const success = await midiService.enable();

  if (success) {
    if (enableBtn) enableBtn.style.display = 'none';
    updateDeviceList();
    updateStatusMessage();

    const settings = await window.electronAPI.getSettings();
    setupTestMode(settings.midi.hihatPedalCC);

    // Auto-attach first available device
    const devices = midiService.getInputDevices();
    if (devices.length > 0) {
      midiService.attachInput(devices[0].id);
      updateSidebarLed(true);
    }
  } else {
    if (statusMsg) {
      statusMsg.textContent = 'Failed to enable MIDI. Check browser permissions.';
      statusMsg.classList.add('midi-setup__status--error');
    }
  }
}

function updateDeviceList(): void {
  const container = document.getElementById('midi-device-list');
  if (!container) return;

  const devices = midiService.getInputDevices();
  const activeInputName = midiService.getActiveInputName();

  if (devices.length === 0) {
    container.innerHTML = '<p class="midi-setup__no-devices">No MIDI devices detected. Connect a device and try again.</p>';
    return;
  }

  container.innerHTML = devices
    .map(
      (d) => `
    <button class="midi-setup__device ${d.name === activeInputName ? 'midi-setup__device--active' : ''}"
      data-device-id="${d.id}">
      <span class="led ${d.name === activeInputName ? 'led--active' : 'led--off'}"></span>
      <span class="midi-setup__device-name">${d.name}</span>
      <span class="midi-setup__device-mfr">${d.manufacturer || 'Unknown'}</span>
    </button>
  `
    )
    .join('');

  // Attach click listeners
  container.querySelectorAll('.midi-setup__device').forEach((btn) => {
    btn.addEventListener('click', () => {
      const deviceId = (btn as HTMLElement).dataset.deviceId;
      if (deviceId) {
        midiService.attachInput(deviceId);
        updateDeviceList(); // Re-render to show active state
        updateSidebarLed(true);
      }
    });
  });
}

function updateStatusMessage(): void {
  const statusMsg = document.getElementById('midi-status-msg');
  if (!statusMsg) return;

  const devices = midiService.getInputDevices();
  const activeName = midiService.getActiveInputName();

  if (!midiService.isEnabled()) {
    statusMsg.textContent = 'MIDI not enabled. Click Enable MIDI to start.';
    return;
  }

  if (devices.length === 0) {
    statusMsg.textContent = 'MIDI enabled. No devices found.';
  } else if (activeName) {
    statusMsg.textContent = `Connected to: ${activeName}`;
    statusMsg.className = 'midi-setup__status midi-setup__status--connected';
  } else {
    statusMsg.textContent = `${devices.length} device(s) found. Select one below.`;
  }
}

function setupTestMode(hihatPedalCC: number): void {
  const unsubNote = midiService.onNote((event: MidiNoteEvent) => {
    const padEl = document.getElementById('midi-hit-pad');
    const detailsEl = document.getElementById('midi-hit-details');

    if (padEl) {
      padEl.textContent = event.pad
        ? `${event.pad} (${event.zone})`
        : `Note ${event.note}`;
    }
    if (detailsEl) {
      detailsEl.textContent = `Note: ${event.note} | Velocity: ${event.velocity} | Ch: ${event.channel}`;
    }

    // Light up the pad in the grid
    highlightPad(event.pad ?? `note-${event.note}`, event.normalizedVelocity);
  });

  const unsubCC = midiService.onCC((event: MidiCCEvent) => {
    if (event.controller === hihatPedalCC) {
      const stateEl = document.getElementById('hihat-state');
      if (stateEl) {
        const state = event.value < 40 ? 'Open' : event.value < 90 ? 'Half' : 'Closed';
        stateEl.textContent = `${state} (${event.value})`;
      }
    }
  });

  cleanupFns.push(unsubNote, unsubCC);
}

function highlightPad(padName: string, intensity: number): void {
  const grid = document.getElementById('drum-grid');
  if (!grid) return;

  const padEl = grid.querySelector(`[data-pad="${padName}"]`) as HTMLElement;
  if (!padEl) return;

  padEl.style.opacity = String(0.5 + intensity * 0.5);
  padEl.classList.add('midi-setup__drum-pad--hit');

  setTimeout(() => {
    padEl.classList.remove('midi-setup__drum-pad--hit');
    padEl.style.opacity = '';
  }, 150);
}

function renderPadMapTable(padMap: Record<number, { pad: string; zone: string }>): void {
  const container = document.getElementById('pad-map-table');
  if (!container) return;

  const entries = Object.entries(padMap)
    .map(([note, mapping]) => ({ note: parseInt(note, 10), ...mapping }))
    .sort((a, b) => a.note - b.note);

  const isLearning = midiLearnActive;

  container.innerHTML = `
    <table class="midi-setup__table">
      <thead>
        <tr>
          <th>MIDI Note</th>
          <th>Pad</th>
          <th>Zone</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>
        ${entries
          .map(
            (e) => `
          <tr data-pad="${e.pad}" data-zone="${e.zone}">
            <td>${e.note}</td>
            <td>${e.pad}</td>
            <td>${e.zone}</td>
            <td>
              ${
                isLearning && midiLearnPadName === e.pad && midiLearnZone === e.zone
                  ? `<span class="midi-setup__learn-active">
                       <i class="fas fa-circle"></i> Listening...
                     </span>
                     <button class="btn btn--ghost btn--learn midi-learn-cancel"
                             data-pad="${e.pad}" data-zone="${e.zone}">
                       Cancel
                     </button>`
                  : `<button class="btn btn--ghost btn--learn midi-learn-btn"
                             data-pad="${e.pad}" data-zone="${e.zone}">
                       Learn
                     </button>`
              }
            </td>
          </tr>
        `
          )
          .join('')}
      </tbody>
    </table>
  `;

  // Attach Learn button listeners
  container.querySelectorAll('.midi-learn-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const el = btn as HTMLElement;
      const padName = el.dataset.pad!;
      const zone = el.dataset.zone!;
      startMidiLearn(padName, zone);
    });
  });

  // Attach Cancel button listeners
  container.querySelectorAll('.midi-learn-cancel').forEach((btn) => {
    btn.addEventListener('click', () => {
      cancelMidiLearn();
    });
  });
}

/* ========================================
   MIDI Learn Mode (Gate 1.6)
   ======================================== */

function startMidiLearn(padName: string, zone: string): void {
  // Cancel any existing learn session
  cancelMidiLearn();

  midiLearnActive = true;
  midiLearnPadName = padName;
  midiLearnZone = zone;

  // Re-render table to show "Listening..." indicator
  reRenderPadMapTable();

  // Subscribe to next MIDI note
  midiLearnUnsubscribe = midiService.onNote(async (event: MidiNoteEvent) => {
    const noteNumber = event.note;

    // Get current settings
    const settings = await window.electronAPI.getSettings();
    const padMap = { ...settings.midi.padMap };

    // Remove any existing mapping for this pad+zone (old note)
    for (const [key, mapping] of Object.entries(padMap)) {
      if (mapping.pad === padName && mapping.zone === zone) {
        delete padMap[parseInt(key, 10)];
      }
    }

    // Assign the new note
    padMap[noteNumber] = { pad: padName, zone: zone };

    // Save updated settings
    settings.midi.padMap = padMap;
    await window.electronAPI.saveSettings(settings);
    midiService.setPadMap(padMap);

    // Exit learn mode
    cancelMidiLearn();

    // Re-render with updated map
    renderPadMapTable(padMap);
  });
}

function cancelMidiLearn(): void {
  if (midiLearnUnsubscribe) {
    midiLearnUnsubscribe();
    midiLearnUnsubscribe = null;
  }
  const wasActive = midiLearnActive;
  midiLearnActive = false;
  midiLearnPadName = null;
  midiLearnZone = null;

  // Re-render only if we were actively learning (to clear the UI)
  if (wasActive) {
    reRenderPadMapTable();
  }
}

async function reRenderPadMapTable(): Promise<void> {
  const settings = await window.electronAPI.getSettings();
  renderPadMapTable(settings.midi.padMap);
}

/* ========================================
   Latency Calibration (Gate 1.9)
   ======================================== */

const CALIBRATION_BPM = 100;
const CALIBRATION_BEATS = 8;

function startCalibration(): void {
  if (calibrationRunning) return;

  calibrationRunning = true;
  calibrationBeatTimes = [];
  calibrationHitDiffs = [];
  calibrationBeatCount = 0;

  const startBtn = document.getElementById('calibration-start-btn');
  const progressEl = document.getElementById('calibration-progress');
  const resultEl = document.getElementById('calibration-result');

  if (startBtn) startBtn.style.display = 'none';
  if (resultEl) resultEl.style.display = 'none';
  if (progressEl) {
    progressEl.style.display = 'flex';
    progressEl.className = 'midi-setup__calibration-progress';
    progressEl.innerHTML = `
      <i class="fas fa-circle"></i>
      <span>Hit any pad in time with the metronome... (0 / ${CALIBRATION_BEATS})</span>
    `;
  }

  // Listen for MIDI hits during calibration
  calibrationUnsubNote = midiService.onNote((event: MidiNoteEvent) => {
    if (!calibrationRunning) return;
    if (calibrationBeatTimes.length === 0) return; // no beats yet

    // Find the closest beat time to this hit
    const hitTime = performance.now();
    const lastBeatTime = calibrationBeatTimes[calibrationBeatTimes.length - 1];
    const diff = hitTime - lastBeatTime;

    // Only accept hits within a reasonable window (e.g., +-300ms of a beat)
    if (Math.abs(diff) <= 300) {
      calibrationHitDiffs.push(diff);
      updateCalibrationProgress();

      if (calibrationHitDiffs.length >= CALIBRATION_BEATS) {
        finishCalibration();
      }
    }
  });

  // Start the metronome
  metronome.start({
    bpm: CALIBRATION_BPM,
    beatsPerBar: 4,
    onBeat: (beatIndex: number) => {
      calibrationBeatTimes.push(performance.now());
      calibrationBeatCount++;
    },
  });
}

function updateCalibrationProgress(): void {
  const progressEl = document.getElementById('calibration-progress');
  if (!progressEl) return;

  progressEl.innerHTML = `
    <i class="fas fa-circle"></i>
    <span>Hit any pad in time with the metronome... (${calibrationHitDiffs.length} / ${CALIBRATION_BEATS})</span>
  `;
}

function finishCalibration(): void {
  metronome.stop();
  calibrationRunning = false;

  if (calibrationUnsubNote) {
    calibrationUnsubNote();
    calibrationUnsubNote = null;
  }

  const offset = calculateLatencyOffset(calibrationHitDiffs);

  const progressEl = document.getElementById('calibration-progress');
  const resultEl = document.getElementById('calibration-result');
  const startBtn = document.getElementById('calibration-start-btn');

  if (progressEl) progressEl.style.display = 'none';

  if (resultEl) {
    resultEl.style.display = 'flex';
    resultEl.className = 'midi-setup__calibration-result';
    resultEl.innerHTML = `
      <div>
        <div class="midi-setup__calibration-value">${offset > 0 ? '+' : ''}${offset} ms</div>
        <div class="midi-setup__calibration-label">Average latency offset</div>
      </div>
      <button id="calibration-save-btn" class="btn btn--primary">
        <i class="fas fa-save"></i> Save
      </button>
    `;

    const saveBtn = document.getElementById('calibration-save-btn');
    saveBtn?.addEventListener('click', async () => {
      const settings = await window.electronAPI.getSettings();
      settings.midi.latencyOffsetMs = offset;
      await window.electronAPI.saveSettings(settings);

      if (saveBtn) {
        saveBtn.textContent = 'Saved!';
        saveBtn.setAttribute('disabled', 'true');
      }
    });
  }

  if (startBtn) {
    startBtn.style.display = '';
    startBtn.innerHTML = '<i class="fas fa-redo"></i> Re-Calibrate';
  }
}

function stopCalibration(): void {
  if (calibrationRunning) {
    metronome.stop();
    calibrationRunning = false;
  }
  if (calibrationUnsubNote) {
    calibrationUnsubNote();
    calibrationUnsubNote = null;
  }
  calibrationBeatTimes = [];
  calibrationHitDiffs = [];
  calibrationBeatCount = 0;
}

function updateSidebarLed(connected: boolean): void {
  const led = document.getElementById('midi-led');
  if (!led) return;
  led.className = connected ? 'led led--active' : 'led led--off';
  led.setAttribute(
    'aria-label',
    connected ? 'MIDI status: connected' : 'MIDI status: disconnected'
  );
}
