# Micro-Interactions Specification

## Overview

Every user interaction produces immediate visual feedback. All animations use design tokens for duration and easing. All must respect `prefers-reduced-motion`.

---

## 1. Step Sequencer Interactions

### Step Toggle On
1. User clicks empty step
2. Step flashes to full brightness (channel color at 150% brightness) — `var(--duration-instant)` (50ms)
3. Settles to "on" state: full channel color with subtle `box-shadow` glow — `var(--duration-fast)` (100ms)

### Step Toggle Off
1. User clicks active step
2. Step flashes white briefly — `var(--duration-instant)` (50ms)
3. Fades to "off" state: desaturated channel color at 20% opacity — `var(--duration-normal)` (200ms)

### Playback Cursor
- Column highlight moves across steps in sync with BPM
- Background: `rgba(255, 255, 255, 0.05)` + left border `rgba(255, 255, 255, 0.1)`
- Transition: `left 0ms linear` (instant jump per step, synced to audio clock)
- Current step brightens by `filter: brightness(1.3)` for step duration, then resets

### Step Hover
- Border color transitions to channel color at 50% opacity — `var(--duration-fast)`
- Cursor: `pointer`

---

## 2. Transport Controls

### Play Button Press
1. Button depresses: `transform: translateY(1px)` — `var(--duration-instant)`
2. Icon color: `var(--text-tertiary)` → `var(--color-success)` — `var(--duration-fast)`
3. Subtle green glow appears: `box-shadow: var(--glow-success)` — `var(--duration-fast)`
4. First beat: brief pulse animation on play button

### Stop Button Press
1. Play button green fades out — `var(--duration-normal)` (200ms)
2. Glow dissipates — `var(--duration-normal)`

### Record Button
- Armed: Pulsing red glow, `animation: pulse 1.5s ease-in-out infinite`
- Recording: Solid red with steady glow

### BPM Adjustment
- Scroll/drag: Value changes immediately with `var(--font-mono)` counter animation
- Tap tempo: Flash `var(--accent-primary)` on each tap, show calculated BPM after 4+ taps

---

## 3. Practice Hit Feedback

### MIDI Note Hit (Correct)
1. Corresponding pad/channel row flashes — `var(--duration-instant)`
2. Timing indicator appears:
   - **Perfect**: Green ring expands and fades, slight scale-up `transform: scale(1.1)` → `scale(1)`
   - **Great**: Green dot indicator
   - **Good**: Gold dot indicator
   - **Off**: Orange dot, shifted left (early) or right (late) proportional to delta
   - **Miss**: Red X fades in
3. Score counter increments with number roll animation

### Combo Counter
- Increments: Number rolls up with `var(--ease-out)`, `var(--duration-fast)`
- Milestone hits (10, 25, 50, 100): Brief scale-up `1.2x` with `var(--ease-bounce)`
- Combo break: Number shakes (3px horizontal oscillation, 200ms), resets to 0

### Velocity Display
- Dynamic fill on pad visualization proportional to MIDI velocity (0-127)
- Soft hits (< 40): Dim color, small fill
- Medium hits (40-90): Normal color, medium fill
- Hard hits (90-127): Bright color, full fill, slight glow

---

## 4. LED Indicators

### MIDI Connected
- Transition from off (`var(--gray-700)`) to active (green `var(--color-success)`)
- `var(--duration-normal)`, with glow fade-in

### MIDI Disconnected
- Green fades to red (`var(--color-error)`) — blinks 3 times — settles to off
- Total animation: ~1.5s

### Beat Sync LED
- Flash green on each downbeat (beat 1): `animation: flash 100ms ease-out`
- Dimmer flash on beats 2, 3, 4

---

## 5. Navigation

### Sidebar Item Hover
- Background: transparent → `var(--bg-hover)` — `var(--duration-fast)`
- Icon: `var(--text-tertiary)` → `var(--text-secondary)` — `var(--duration-fast)`

### Sidebar Item Active
- Left border: 3px `var(--accent-primary)` slides in from left — `var(--duration-normal)`
- Background: `var(--bg-hover)`
- Icon: `var(--accent-primary)`

### Page Transitions
- Outgoing page: `opacity: 1 → 0`, `transform: translateX(0) → translateX(-8px)` — `var(--duration-slow)`
- Incoming page: `opacity: 0 → 1`, `transform: translateX(8px) → translateX(0)` — `var(--duration-slow)`
- Stagger child elements entry by 30ms each for up to 5 children

---

## 6. Cards and Content

### Card Hover (Interactive Cards)
- Border: `var(--border-default)` → `var(--border-strong)` — `var(--duration-fast)`
- Shadow: `var(--shadow-1)` → `var(--shadow-2)` — `var(--duration-fast)`
- `transform: translateY(-1px)` — `var(--duration-fast)`

### Card Press
- `transform: translateY(0)` — `var(--duration-instant)`
- Shadow returns to `var(--shadow-1)`

### Loading States
- Skeleton shimmer: Linear gradient animation, `var(--bg-elevated)` to `var(--bg-overlay)` sweep
- Duration: 1.5s per cycle
- Pulse on text placeholders

---

## 7. Chat / LLM Streaming

### Message Appearance
- AI message: Slides in from left + fades in — `var(--duration-slow)`
- User message: Slides in from right + fades in — `var(--duration-slow)`

### Streaming Response
- Text appears character-by-character (or chunk-by-chunk from SSE)
- Blinking cursor at end: `|` blinks at 530ms interval
- Three-dot typing indicator before first chunk: `animation: dot-pulse 1.5s ease-in-out infinite`

---

## 8. VU Meter Animation

### Level Update
- Segments activate bottom-to-top as level increases
- Attack (rise): ~5ms (near-instant, matches audio)
- Release (fall): ~300ms (gradual decay, mimics real VU behavior)
- Peak hold line: Rises instantly, holds for 1s, then falls at 10dB/s

### Accuracy Meter (Practice Mode)
- Overall accuracy displayed as VU-style meter
- Color matches accuracy rating:
  - 90-100%: Full green
  - 70-89%: Green to yellow transition
  - 50-69%: Yellow to orange
  - < 50%: Orange to red
- Updates after each hit with smooth interpolation

---

## 9. Knob Interactions

### Drag Adjustment
- Rotation: Indicator line rotates smoothly following vertical drag — no transition (real-time)
- Arc fill: SVG stroke-dasharray updates in real-time
- Value tooltip: Appears above knob after 100ms of drag, shows current value

### Hover
- Subtle brightness increase: `filter: brightness(1.1)` — `var(--duration-fast)`

### Double-Click Reset
- Value snaps to default
- Brief flash of `var(--accent-primary)` on indicator — `var(--duration-fast)`
- Arc animates to default position — `var(--duration-normal)`

### Scroll Wheel
- Fine increment per notch
- No visible tooltip unless threshold of 3+ notches in 500ms

---

## 10. Metronome Visual

### Beat Indicator Bar
```
[1] [2] [3] [4]
```
- Current beat: `var(--accent-primary)` background, scale 1.1x — `var(--duration-instant)`
- Downbeat (1): Extra-bright, slightly larger pulse
- Off beats: `var(--bg-elevated)`, `var(--text-tertiary)` text
- Transition between beats: instant (quantized to audio clock)

### Pendulum/Pulse Option
- Radial pulse emanating from center, synced to BPM
- `transform: scale(1) → scale(1.05)`, opacity 1 → 0.5 — duration = one beat
