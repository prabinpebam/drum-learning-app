# MIDI Drum Training Tools: Technical Research

## Research Date: February 2026

---

## 1. HOW MIDI DRUM TRAINING WORKS

### The Core Loop
1. **Input**: Player hits a pad on an electronic drum kit.
2. **MIDI message generated**: The drum module converts the hit into a MIDI Note On message containing: note number (which pad), velocity (how hard), and timestamp.
3. **Transmission**: MIDI data travels via USB-MIDI (preferred for low latency) or traditional 5-pin MIDI to the computer.
4. **Software reception**: The training app receives the MIDI message via the system's MIDI subsystem.
5. **Comparison**: The app compares the received note against what was expected at that moment (from the lesson/pattern being practiced).
6. **Feedback**: Visual and/or audio feedback is provided in real-time (correct hit, incorrect hit, timing offset).
7. **Scoring**: Cumulative accuracy and timing metrics are calculated.

### Key Technical Challenges

#### Latency
- **Total system latency** = MIDI hardware latency + OS MIDI processing + application processing + audio output latency.
- **Acceptable threshold**: For real-time drumming feedback, total system latency should be under 10ms. Above 20ms, players perceive noticeable delay.
- **USB-MIDI latency**: Typically 1-5ms (excellent). The Roland TD-17 via USB is ~3-5ms.
- **Bluetooth MIDI latency**: Typically 10-30ms (problematic for drums). Not recommended for real-time training.
- **5-pin MIDI latency**: ~1-2ms for the MIDI protocol itself, but requires a MIDI interface which adds its own latency.
- **Audio output latency**: If the app plays audio (click, sounds), the audio buffer size affects perceived latency. A 256-sample buffer at 44.1kHz = ~5.8ms. A 128-sample buffer = ~2.9ms.

#### Timing Window Design
- **How tight should "correct" timing be?** This is a critical design decision.
  - **Tight (< 10ms)**: Used in games like Rock Band on "Expert" mode. Frustrating for beginners.
  - **Medium (10-30ms)**: Good for intermediate practice. Matches what a skilled drummer achieves.
  - **Loose (30-50ms)**: Appropriate for beginners. Encourages playing without punishing small timing inconsistencies.
  - **Adaptive windows**: Some tools widen the window for beginners and tighten it as skill improves. This is considered best practice.
- **Early vs. late distinction**: The system should differentiate between playing ahead of the beat (early/rushing) and behind the beat (late/dragging). This information is pedagogically valuable.

#### Velocity Handling
- **Dynamic practice**: Velocity data (1-127) reveals whether the student is playing with appropriate dynamics.
- **Ghost notes**: Very soft notes (velocity < 30) are common in drumming and must be detected, not filtered as noise.
- **Accents**: High-velocity hits (velocity > 100) on specific beats are part of proper technique.
- **Velocity thresholds**: Need to be configurable because different drum modules and pad types produce different velocity curves.

#### MIDI Note Mapping
- **Not standardized**: Different drum modules assign different MIDI note numbers to the same physical drum.
- **General MIDI Percussion Map** (Channel 10) is a loose standard, but manufacturers deviate.
- **Custom mapping is essential**: The app must allow users to configure which MIDI note number corresponds to which kit piece.
- **Multi-zone pads**: A single pad (e.g., snare) may send different notes for head, rim, and cross-stick zones. The app needs to handle this.

---

## 2. WEB MIDI API (For Electron/Browser Apps)

### Overview
The Web MIDI API is a W3C standard that provides web applications with access to MIDI devices. It is supported in Chromium-based browsers (and therefore Electron).

### Key API Surface

```javascript
// Request MIDI access
navigator.requestMIDIAccess({ sysex: false })
  .then(onMIDISuccess)
  .catch(onMIDIFailure);

function onMIDISuccess(midiAccess) {
  // List available MIDI inputs
  for (const input of midiAccess.inputs.values()) {
    console.log(`Input: ${input.name} (${input.manufacturer})`);
    input.onmidimessage = handleMIDIMessage;
  }

  // Listen for device connect/disconnect
  midiAccess.onstatechange = (event) => {
    console.log(`${event.port.name} ${event.port.state}`);
  };
}

function handleMIDIMessage(message) {
  const [status, note, velocity] = message.data;
  const timestamp = message.timeStamp; // High-resolution timestamp

  const command = status >> 4;
  const channel = status & 0xf;

  if (command === 9 && velocity > 0) {
    // Note On
    console.log(`Note ${note} velocity ${velocity} at ${timestamp}`);
  } else if (command === 8 || (command === 9 && velocity === 0)) {
    // Note Off
  } else if (command === 11) {
    // Control Change (e.g., hi-hat pedal CC#4)
    console.log(`CC ${note} value ${velocity}`);
  }
}
```

### Electron-Specific Considerations
- **Permissions**: Electron's Chromium requires MIDI permissions. In Electron, this can be auto-granted via `session.setPermissionRequestHandler`.
- **No sysex needed**: For drum training, System Exclusive (sysex) messages are not needed. Basic MIDI (Note On/Off, CC) suffices.
- **Device hot-plugging**: The Web MIDI API supports `onstatechange` events for devices connecting/disconnecting during runtime.
- **Timestamp precision**: `message.timeStamp` uses `DOMHighResTimeStamp` (microsecond precision), which is essential for accurate timing assessment.

### Limitations
- **No MIDI output needed** for basic training (only input/listening). MIDI output would be needed if the app wants to trigger sounds on the drum module.
- **Windows MIDI**: Windows uses WinMM for MIDI, which the Web MIDI API abstracts. USB-MIDI devices are generally class-compliant and work without additional drivers.
- **Single-client access on Windows**: Windows traditionally allows only one application to access a MIDI device at a time. If another app (DAW, Melodics) is using the TD-17, our app cannot access it simultaneously.

---

## 3. EXISTING MIDI DRUM TRAINING IMPLEMENTATIONS

### Melodics (Technical Architecture)
- Built with **Electron** (earlier versions may have used different tech, but recent versions use web technologies).
- Uses a custom MIDI layer that wraps the Web MIDI API with additional OS-level MIDI access for broader compatibility.
- **Note highway rendering**: Uses WebGL/Canvas for smooth 60fps animation of scrolling notes.
- **Timing engine**: A precise internal clock synchronized with audio playback. Incoming MIDI events are compared against the expected timestamp from the lesson data.
- **Scoring algorithm**: Proprietary, but observed behavior suggests:
  - Perfect timing (< 10ms offset): Full score.
  - Good timing (10-30ms): Partial score.
  - Acceptable (30-50ms): Minimal score.
  - Miss (> 50ms or wrong note): Zero/negative score.
- **Audio engine**: Likely uses Web Audio API for low-latency audio playback of backing tracks and click.

### Rock Band / Clone Hero (Reference Implementation)
- While not a training tool, Rock Band's drum mode is relevant for understanding timing windows and user engagement.
- **Note highway concept**: Originated in Guitar Hero/Rock Band and has become the de facto standard for this type of visual rhythm interface.
- **Multiple difficulty levels**: Simplify patterns for easier modes, full notation for expert.
- **Star Power / Overdrive**: Engagement mechanic that rewards streaks of correct hits.
- **Calibration**: Both audio and video calibration to account for display lag and audio lag.

### Open-Source References

#### OpenDrums / LMMS Drum Features
- Open-source DAWs like LMMS support MIDI drum input and pattern visualization.
- Not training-focused but provide reference implementations for MIDI drum handling.

#### Midi-drum-trainer (GitHub projects)
- Several open-source projects exist for basic MIDI drum training:
  - Typically Python or JavaScript-based.
  - Basic "play along with a pattern" functionality.
  - Often lack polish, UI quality, and sustained development.
  - Useful as technical references for MIDI handling and timing comparison logic.

---

## 4. TIMING ANALYSIS BEST PRACTICES

### Measuring Timing Accuracy
- **Absolute timing offset**: The difference in milliseconds between when a note was expected and when it was played.
- **Statistical measures**:
  - **Mean offset**: Reveals systematic tendency (consistently early or late).
  - **Standard deviation**: Reveals consistency. A low mean offset with high standard deviation means inconsistent timing.
  - **Distribution visualization**: Histogram of timing offsets reveals the player's timing profile.
- **Beat-relative accuracy**: Express timing as a percentage of the beat duration. At 120 BPM, one beat = 500ms. A 25ms offset = 5% of the beat.

### Visualization Approaches
- **Scatter plot**: Time on X-axis, offset on Y-axis. Shows timing accuracy over the course of a performance.
- **Histogram**: Distribution of timing offsets. Bell curve centered on 0 = good. Skewed = systematic timing issue.
- **Heat map**: Color-coded visualization showing which beats/subdivisions are consistently accurate vs. problematic.
- **Trend line**: Timing accuracy plotted over sessions/days to show improvement.
- **Per-limb analysis**: Separate timing analysis for each drum/cymbal to identify which limbs have timing issues.

### Common Timing Issues to Detect
1. **Rushing**: Consistently early. Common when excited or playing fills.
2. **Dragging**: Consistently late. Common with complex patterns or fatigue.
3. **Flamming**: Hands hitting slightly apart when they should be simultaneous (e.g., snare + kick together). Detectable as two notes with the same expected time but small actual offset.
4. **Inconsistent dynamics**: Velocity varying unexpectedly across beats that should be even.
5. **Subdivision accuracy**: 16th notes or triplets that are uneven (e.g., swing feel when straight is intended, or vice versa).

---

## 5. ROLAND TD-17 SPECIFIC INTEGRATION NOTES

### Connection Setup
1. Connect TD-17 to computer via USB cable (Type B USB on module).
2. On the TD-17 module, ensure USB-MIDI is enabled (Menu > Setup > USB > MIDI).
3. The module should appear as "TD-17" in the system's MIDI device list.
4. No additional drivers required on Windows 10/11 (class-compliant USB-MIDI).

### Module Settings That Affect MIDI Output
- **Local Control**: If ON, the module plays its internal sounds AND sends MIDI. If OFF, it only sends MIDI (useful when using software sounds).
- **MIDI Channel**: Default is Channel 10 (GM Percussion). Configurable per pad.
- **Velocity Curve**: The module has multiple velocity curves that affect how physical hits translate to MIDI velocity values. Users should be aware that changing this on the module changes what the app receives.
- **Cross-talk cancellation**: The module's cross-talk settings affect which MIDI notes are sent. Aggressive cross-talk cancellation may suppress legitimate soft hits.
- **Positional sensing**: The snare pad supports positional sensing, sent as CC#16. This can be used for advanced training features (e.g., center vs. edge hits).

### Practical Considerations
- **Audio routing**: Users may want to hear the TD-17's internal sounds while training. Two approaches:
  1. Use the TD-17's headphone output for drum sounds while the computer handles the training app's audio (metronome, backing tracks).
  2. Route all audio through the computer (requires ASIO or WASAPI for low latency on Windows).
- **USB audio**: The TD-17 also sends USB audio (2-channel), which could be used for audio-based monitoring as an alternative to MIDI.
- **Simultaneous access**: The TD-17's USB-MIDI can only be accessed by one application at a time on Windows. The app should clearly indicate when it has/lacks MIDI access and guide users to close competing applications.
