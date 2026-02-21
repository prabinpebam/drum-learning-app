# MIDI & Audio Technical Research

## 1. Web MIDI API

### Overview
The Web MIDI API provides programmatic access to MIDI devices via `navigator.requestMIDIAccess()`. Returns a `MIDIAccess` object with maps of available MIDI input and output ports.

### Core API Flow

```javascript
// Request MIDI access (sysex: true needed for System Exclusive messages)
const midiAccess = await navigator.requestMIDIAccess({ sysex: true });

// Enumerate inputs
for (const [id, input] of midiAccess.inputs) {
  console.log(`Input: ${input.name} (${input.manufacturer})`);
  input.onmidimessage = handleMIDIMessage;
}

// Enumerate outputs
for (const [id, output] of midiAccess.outputs) {
  console.log(`Output: ${output.name} (${output.manufacturer})`);
}

// Listen for device connection/disconnection
midiAccess.onstatechange = (event) => {
  console.log(event.port.name, event.port.state); // "connected" or "disconnected"
};
```

### MIDI Message Format

Every MIDI message arrives as a `MIDIMessageEvent` with:
- `data`: `Uint8Array` containing the raw MIDI bytes
- `timeStamp`: `DOMHighResTimeStamp` in milliseconds from `performance.now()` origin

```javascript
function handleMIDIMessage(event) {
  const [status, data1, data2] = event.data;
  const command = status >> 4;   // Upper nibble: message type
  const channel = status & 0x0F; // Lower nibble: channel (0-15)

  switch (command) {
    case 0x9: // Note On
      if (data2 > 0) {
        onNoteOn(channel, data1, data2, event.timeStamp);
      } else {
        onNoteOff(channel, data1, event.timeStamp); // velocity 0 = Note Off
      }
      break;
    case 0x8: // Note Off
      onNoteOff(channel, data1, event.timeStamp);
      break;
    case 0xB: // Control Change
      onControlChange(channel, data1, data2, event.timeStamp);
      break;
    case 0xF: // System messages (sysex, etc.)
      handleSystemMessage(event.data);
      break;
  }
}
```

### Key Message Types for Drums

| Status Byte | Command | Meaning |
|---|---|---|
| `0x90`-`0x9F` | Note On | Pad hit (channel in lower nibble) |
| `0x80`-`0x8F` | Note Off | Pad release |
| `0xB0`-`0xBF` | Control Change | Hi-hat pedal position (CC#4), etc. |
| `0xC0`-`0xCF` | Program Change | Kit selection |
| `0xF0`...`0xF7` | SysEx | Roland-specific configuration |

### Timing Precision

The `event.timeStamp` uses `DOMHighResTimeStamp` providing sub-millisecond precision. The timestamp reflects when the MIDI message was received by the OS MIDI driver, not when the JavaScript handler runs — accurate even with JS event loop jitter.

USB-MIDI latency is typically 1-3ms. For drum practice this is negligible and calibratable.

### Browser / Electron Support

| Environment | Support | Notes |
|---|---|---|
| Chrome 43+ | Full | Standard support, permission prompt |
| Edge (Chromium) | Full | Same as Chrome |
| Electron (Chromium) | Full | No permission prompt needed (configurable) |
| Firefox | Partial | Behind flag, limited SysEx |
| Safari | No | Not supported |

In Electron, auto-grant MIDI permissions:

```javascript
const { session } = require('electron');
session.defaultSession.setPermissionRequestHandler((webContents, permission, callback) => {
  if (permission === 'midi' || permission === 'midiSysex') {
    callback(true);
  } else {
    callback(false);
  }
});
```

---

## 2. Roland TD-17 MIDI Implementation

### Overview
The TD-17 sends standard MIDI over USB. Appears as "TD-17" or "Roland TD-17". Sends on **MIDI Channel 10** by default (GM standard drum channel, zero-indexed channel 9).

### Default MIDI Note Map

| Pad | Zone | Default MIDI Note | GM Note Name |
|---|---|---|---|
| **Kick** | Head | 36 (C1) | Bass Drum 1 |
| **Snare** | Head | 38 (D1) | Acoustic Snare |
| **Snare** | Rim | 40 (E1) | Electric Snare |
| **Snare** | Cross-stick | 37 (C#1) | Side Stick |
| **Tom 1 (Hi)** | Head | 48 (C2) | Hi Mid Tom |
| **Tom 1** | Rim | 50 (D2) | High Tom |
| **Tom 2 (Mid)** | Head | 45 (A1) | Low Tom |
| **Tom 2** | Rim | 47 (B1) | Low-Mid Tom |
| **Tom 3 (Lo)** | Head | 43 (G1) | High Floor Tom |
| **Tom 3** | Rim | 58 (A#2) | Vibraslap (or custom) |
| **Hi-Hat** | Bow (closed) | 42 (F#1) | Closed Hi-Hat |
| **Hi-Hat** | Bow (open) | 46 (A#1) | Open Hi-Hat |
| **Hi-Hat** | Edge (closed) | 42 (F#1) | Closed Hi-Hat |
| **Hi-Hat** | Edge (open) | 26 (D0) | Open Hi-Hat edge |
| **Hi-Hat Pedal** | Foot close | 44 (G#1) | Pedal Hi-Hat |
| **Crash 1** | Bow | 49 (C#2) | Crash Cymbal 1 |
| **Crash 1** | Edge | 55 (G2) | Splash Cymbal |
| **Crash 2** | Bow | 57 (A2) | Crash Cymbal 2 |
| **Crash 2** | Edge | 52 (E2) | Chinese Cymbal |
| **Ride** | Bow | 51 (D#2) | Ride Cymbal 1 |
| **Ride** | Edge | 59 (B2) | Ride Cymbal 2 |
| **Ride** | Bell | 53 (F2) | Ride Bell |
| **Aux** | Head | 27 (D#0) | Assignable |

**Note**: These are factory defaults. The TD-17 allows reassignment per pad/zone. App should support manual configuration or MIDI learn.

### Hi-Hat Pedal (CC Messages)

**CC#4 (Foot Controller)** on channel 10:
- Value 0: Fully open
- Value 127: Fully closed
- Intermediate values for partial positions

Sent continuously as pedal moves. Quick firm press past threshold triggers Note On for note 44 (foot splash).

### Velocity
Full 7-bit velocity (1-127). Useful for:
- Displaying hit dynamics
- Assessing dynamic control
- Ghost note detection (velocity < 40)

### SysEx Messages

Roland SysEx format: `F0 41 <dev-id> 00 00 00 53 <command> <address> <data...> <checksum> F7`
- `0x41` = Roland manufacturer ID
- Model ID `00 00 00 53` = TD-17
- Commands: `0x12` (DT1 write), `0x11` (RQ1 read)

SysEx is optional for the app — Note On/Off and CC#4 are sufficient.

### Recommended Configurable Pad Map

```javascript
const DEFAULT_TD17_MAP = {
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

## 3. MIDI in Electron: Libraries and Best Practices

### Option A: Native Web MIDI API (Simplest)

Works directly in Electron renderer. No dependencies.

```javascript
async function initMIDI() {
  const access = await navigator.requestMIDIAccess({ sysex: true });
  return access;
}
```

### Option B: `webmidi` v3 (Recommended)

High-level wrapper with friendly event-based interface. Pure JS, no native compilation.

```bash
npm install webmidi
```

```javascript
import { WebMidi } from 'webmidi';

async function initWebMidi() {
  await WebMidi.enable({ sysex: true });

  const td17 = WebMidi.inputs.find(input =>
    input.name.toLowerCase().includes('td-17')
  );

  if (td17) {
    td17.channels[10].addListener('noteon', (e) => {
      console.log(`Note: ${e.note.number}, Velocity: ${e.rawVelocity}, Time: ${e.timestamp}`);
    });

    td17.channels[10].addListener('controlchange', (e) => {
      if (e.controller.number === 4) {
        console.log(`Hi-hat position: ${e.rawValue}`);
      }
    });
  }

  WebMidi.addListener('connected', (e) => console.log('Connected:', e.port.name));
  WebMidi.addListener('disconnected', (e) => console.log('Disconnected:', e.port.name));
}
```

### Option C: `jzz` (Alternative, Node.js + browser)

Lower-level, works in both Node.js and browser contexts. Useful if MIDI access needed in main process.

### Option D: `midi` (Not Recommended)

Native C++ bindings. Requires native compilation and electron-rebuild. Avoid unless necessary.

### Recommended Architecture

```
Renderer Process (Chromium)
  ├── webmidi v3 (wraps Web MIDI API)
  │   ├── Note On/Off events → Practice Monitor
  │   ├── CC events → Hi-Hat display
  │   └── Timestamps → Accuracy engine
  │
  └── IPC to Main Process (for saving data)

Main Process (Node.js)
  ├── Permission handler (auto-grant midi/midiSysex)
  └── Data persistence
```

---

## 4. Real-Time Beat Accuracy Measurement

### Reference Pattern Representation

```javascript
const referencePattern = {
  bpm: 120,
  timeSignature: { beats: 4, noteValue: 4 },
  notes: [
    { time: 0,    pad: 'kick',   velocity: 100 },  // Beat 1
    { time: 500,  pad: 'hihat',  velocity: 80 },   // Beat 2
    { time: 1000, pad: 'snare',  velocity: 100 },  // Beat 3
    { time: 1500, pad: 'hihat',  velocity: 80 },   // Beat 4
  ]
};
// At 120 BPM: beat = 500ms, 8th = 250ms, 16th = 125ms
```

### Timing Window System

**For beginners (recommended starting point):**

| Rating | Window (ms from expected) | Score Weight |
|---|---|---|
| Perfect | +/- 25ms | 100% |
| Great | +/- 50ms | 85% |
| Good | +/- 100ms | 60% |
| Off | +/- 150ms | 30% |
| Miss | > 150ms | 0% |

Windows should be configurable based on skill level.

### Matching Algorithm

```javascript
class AccuracyEngine {
  constructor(pattern, toleranceMs = 150) {
    this.pattern = pattern;
    this.toleranceMs = toleranceMs;
    this.results = [];
    this.unmatchedNotes = [];
    this.patternStartTime = null;
  }

  start(timestamp) {
    this.patternStartTime = timestamp;
    this.unmatchedNotes = [...this.pattern.notes];
  }

  onNoteHit(pad, velocity, timestamp) {
    const relativeTime = timestamp - this.patternStartTime;

    let bestMatch = null;
    let bestDelta = Infinity;

    for (let i = 0; i < this.unmatchedNotes.length; i++) {
      const expected = this.unmatchedNotes[i];
      if (!this.padMatches(pad, expected.pad)) continue;

      const delta = relativeTime - expected.time;
      const absDelta = Math.abs(delta);

      if (absDelta <= this.toleranceMs && absDelta < bestDelta) {
        bestMatch = { index: i, expected, delta };
        bestDelta = absDelta;
      }
    }

    if (bestMatch) {
      this.unmatchedNotes.splice(bestMatch.index, 1);
      const rating = this.getRating(bestDelta);
      this.results.push({
        expected: bestMatch.expected,
        actual: { pad, velocity, time: relativeTime },
        deltaMs: bestMatch.delta, // negative = early, positive = late
        rating,
      });
      return { hit: true, rating, deltaMs: bestMatch.delta };
    }
    return { hit: false, rating: 'extra' };
  }

  getRating(absDeltaMs) {
    if (absDeltaMs <= 25) return 'perfect';
    if (absDeltaMs <= 50) return 'great';
    if (absDeltaMs <= 100) return 'good';
    if (absDeltaMs <= 150) return 'off';
    return 'miss';
  }

  checkMisses(currentRelativeTime) {
    const missed = [];
    this.unmatchedNotes = this.unmatchedNotes.filter(note => {
      if (currentRelativeTime - note.time > this.toleranceMs) {
        missed.push(note);
        this.results.push({ expected: note, actual: null, deltaMs: null, rating: 'miss' });
        return false;
      }
      return true;
    });
    return missed;
  }

  padMatches(playedPad, expectedPad) {
    if (playedPad === expectedPad) return true;
    const groups = {
      hihat: ['hihat', 'hihat-closed', 'hihat-open', 'hihat-pedal'],
      crash: ['crash1', 'crash2'],
    };
    for (const [, members] of Object.entries(groups)) {
      if (members.includes(playedPad) && members.includes(expectedPad)) return true;
    }
    return false;
  }
}
```

### Scoring System

```javascript
function calculateScore(results) {
  const weights = { perfect: 100, great: 85, good: 60, off: 30, miss: 0, extra: 0 };
  let totalPoints = 0, maxPoints = 0, combo = 0, maxCombo = 0;
  const counts = { perfect: 0, great: 0, good: 0, off: 0, miss: 0, extra: 0 };

  for (const result of results) {
    counts[result.rating]++;
    if (result.rating !== 'extra') {
      maxPoints += 100;
      totalPoints += weights[result.rating];
      if (result.rating !== 'miss') { combo++; maxCombo = Math.max(maxCombo, combo); }
      else combo = 0;
    }
  }

  const hits = results.filter(r => r.deltaMs !== null);
  const avgDelta = hits.length ? hits.reduce((s, r) => s + r.deltaMs, 0) / hits.length : 0;

  return {
    percentage: maxPoints > 0 ? (totalPoints / maxPoints) * 100 : 0,
    counts, maxCombo,
    totalNotes: results.filter(r => r.rating !== 'extra').length,
    averageDelta: avgDelta,
    tendency: avgDelta < -15 ? 'early' : avgDelta > 15 ? 'late' : 'balanced',
  };
}
```

### Metronome (Web Audio API)

```javascript
class PatternClock {
  constructor(bpm) {
    this.bpm = bpm;
    this.msPerBeat = 60000 / bpm;
    this.startTime = null;
  }

  start() { this.startTime = performance.now(); }
  getCurrentMs() { return performance.now() - this.startTime; }

  // Schedule via Web Audio for sample-accurate timing (never use setTimeout)
  scheduleMetronomeClick(audioContext, when) {
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.connect(gain);
    gain.connect(audioContext.destination);
    osc.frequency.value = 1000;
    gain.gain.setValueAtTime(0.5, when);
    gain.gain.exponentialRampToValueAtTime(0.001, when + 0.05);
    osc.start(when);
    osc.stop(when + 0.05);
  }
}
```

### Latency Calibration

```javascript
let calibrationOffsetMs = 0; // User-configurable
function adjustTimestamp(rawTimestamp) {
  return rawTimestamp - calibrationOffsetMs;
}
```

---

## 5. Audio Analysis for Drum Practice (Microphone-Based)

### Overview
Secondary input method for users without MIDI drums. Uses Web Audio API with `AudioWorkletNode` for low-latency processing.

### Audio Pipeline

```javascript
async function initAudioAnalysis() {
  const audioContext = new AudioContext({ sampleRate: 44100 });

  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false,
      latencyHint: 'interactive',
    }
  });

  const source = audioContext.createMediaStreamSource(stream);

  // AudioWorklet for low-latency onset detection
  await audioContext.audioWorklet.addModule('onset-detector-worklet.js');
  const onsetDetector = new AudioWorkletNode(audioContext, 'onset-detector');
  source.connect(onsetDetector);
  onsetDetector.port.onmessage = (event) => {
    if (event.data.type === 'onset') {
      handleDrumHit(event.data.timestamp, event.data.amplitude);
    }
  };
}
```

### Energy-Based Onset Detection (AudioWorklet)

```javascript
class OnsetDetectorProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.threshold = 0.02;
    this.ratio = 1.5;
    this.cooldownFrames = 5;
    this.cooldownCounter = 0;
    this.energyHistory = new Float32Array(10);
    this.historyIndex = 0;
  }

  process(inputs) {
    const input = inputs[0];
    if (!input || !input[0]) return true;

    const channelData = input[0];
    let sumOfSquares = 0;
    for (let i = 0; i < channelData.length; i++) {
      sumOfSquares += channelData[i] * channelData[i];
    }
    const energy = Math.sqrt(sumOfSquares / channelData.length);

    this.energyHistory[this.historyIndex] = energy;
    this.historyIndex = (this.historyIndex + 1) % this.energyHistory.length;
    const avgEnergy = this.energyHistory.reduce((a, b) => a + b) / this.energyHistory.length;

    if (this.cooldownCounter === 0 && energy > this.threshold && energy > avgEnergy * this.ratio) {
      this.port.postMessage({ type: 'onset', timestamp: currentTime * 1000, amplitude: energy });
      this.cooldownCounter = this.cooldownFrames;
    }

    if (this.cooldownCounter > 0) this.cooldownCounter--;
    return true;
  }
}
registerProcessor('onset-detector', OnsetDetectorProcessor);
```

### Frequency Band Classification

| Drum | Primary Frequency Range |
|---|---|
| Kick | 40-100 Hz |
| Snare | 150-350 Hz (body), 3-8 kHz (wires) |
| Hi-Hat | 6-12 kHz |
| Toms | 80-300 Hz (varies by size) |
| Crash/Ride | 3-15 kHz |

### Limitations of Audio Detection
1. **Latency**: 5-30ms added vs MIDI (essentially instant)
2. **Accuracy**: Less accurate for timing and pad identification; overlapping sounds hard to separate
3. **Environment**: Requires quiet room or close-miking
4. **Velocity**: Amplitude correlates with velocity but affected by mic distance, gain, room

**Recommendation**: Use MIDI as primary input (user has TD-17). Audio analysis as secondary/optional feature.

### Electron Permissions for Microphone

```javascript
session.defaultSession.setPermissionRequestHandler(
  (webContents, permission, callback) => {
    const allowed = ['midi', 'midiSysex', 'media'];
    callback(allowed.includes(permission));
  }
);
```

---

## Summary: Technology Recommendations

| Concern | Recommendation |
|---|---|
| MIDI Library | `webmidi` v3 in renderer process |
| MIDI Permissions | Auto-grant via `setPermissionRequestHandler` |
| TD-17 Detection | Find by name containing "TD-17" in `WebMidi.inputs` |
| Pad Mapping | Configurable map (MIDI note → pad). Default to GM. Offer MIDI Learn |
| Hi-Hat Tracking | CC#4 on channel 10. Map 0-127 to visual indicator |
| Timing Precision | Use `MIDIMessageEvent.timeStamp` (~1ms USB frame accuracy) |
| Accuracy Engine | Configurable tolerance windows. Start lenient (150ms) for beginners |
| Scoring | Weighted ratings (perfect/great/good/off/miss) + combo + early/late tendency |
| Metronome | Web Audio API `OscillatorNode` (never `setTimeout`) |
| Audio Detection | Optional secondary input. AudioWorklet + energy onset detection |
| Latency Calibration | User taps along to metronome, app measures average offset |
