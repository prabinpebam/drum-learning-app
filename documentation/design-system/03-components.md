# Component Specification

## Overview

All components are reusable, theme-aware, and built using design tokens. No hardcoded styles. Components follow a consistent API pattern with data-attributes for state variations.

### Accessibility Requirements (All Components)

| Requirement | Implementation |
|-------------|---------------|
| Focus visibility | 2px offset outline ring using `var(--border-focus)` on all interactive elements |
| Keyboard navigation | Full tab-order support. Custom controls (knobs, steps) are keyboard-operable |
| ARIA roles | Knobs: `role="slider"` with `aria-valuemin`, `aria-valuemax`, `aria-valuenow` |
| | Steps: `role="checkbox"` with `aria-checked` |
| | VU meters: `role="meter"` with `aria-valuemin`, `aria-valuemax`, `aria-valuenow` |
| | Sidebar nav: `role="navigation"` with `aria-label="Main navigation"` |
| | Transport bar: `role="toolbar"` with `aria-label="Practice controls"` |
| Live regions | Accuracy feedback: `aria-live="polite"` on score display |
| | MIDI connection status: `aria-live="assertive"` |
| | Toast notifications: `role="alert"` |
| Skip navigation | `<a href="#main-content" class="skip-link">Skip to content</a>` as first focusable element |
| Color independence | All color-only indicators (LEDs, accuracy) also have icon/shape/label redundancy |
| Touch targets | All interactive elements minimum 44x44px clickable area |
| Screen reader labels | All icon-only buttons have `aria-label` (e.g., play button: `aria-label="Start practice"`) |

---

## 1. Navigation

### Sidebar Navigation

The primary navigation mechanism. Fixed left sidebar with icon + label items.

**Structure:**
```
+--[Sidebar]------------------+
| [Logo / App Name]           |
|                              |
| [icon] Lessons               |
| [icon] Practice              |
|   > Rudiments                |
|   > Songs                    |
|   > Free Play                |
| [icon] Videos                |
| [icon] Progress              |
| [icon] MIDI Setup            |
| [icon] Settings              |
|                              |
| [Theme Toggle]               |
| [MIDI Status LED]            |
+------------------------------+
```

**Specifications:**
- Width: `var(--sidebar-width)` (240px), collapsible to `var(--sidebar-collapsed)` (64px icons-only)
- Background: `var(--bg-surface)`
- Border-right: 1px solid `var(--border-default)`
- Nav items: 44px height, `var(--space-3)` horizontal padding
- Active item: `var(--accent-primary)` left border (3px), `var(--bg-hover)` background
- Hover: `var(--bg-hover)` background
- Icon: FontAwesome, 20px, `var(--text-secondary)`, active: `var(--accent-primary)`
- Label: `var(--text-sm)`, `var(--weight-medium)`, `var(--text-primary)`
- Sub-items: indented `var(--space-6)` from left, `var(--text-sm)`

---

## 2. Transport Controls

Persistent bar at bottom or top of the main content area during practice.

**Structure:**
```
[<<Prev] [Stop ■] [Play ▶] [Record ●]  |  BPM: [120]  |  [Loop] [Metronome] [Count-in]  |  0:00 / 2:00
```

**Specifications:**
- Height: `var(--transport-height)` (48px)
- Background: `var(--bg-elevated)`
- Border-top: 1px solid `var(--border-default)`
- Buttons: `var(--transport-btn-size)` (36px), icon-only, rounded `var(--radius-2)`
- Play: Green (`var(--color-success)`) when active, glow effect
- Stop: Default color, lights `var(--text-primary)` when stopped
- Record: Red (`var(--color-error)`) when recording, pulsing animation
- BPM display: `var(--font-mono)`, `var(--text-lg)`, `var(--accent-primary)` color
- BPM input: Editable field, click to type, scroll/drag to adjust
- Dividers: 1px vertical line, `var(--border-default)`

---

## 3. Step Sequencer (Drum Pattern Display)

The core visual component for displaying and editing drum patterns. FL Studio-inspired grid.

**Structure:**
```
         Beat 1      Beat 2      Beat 3      Beat 4
         1  2  3  4  5  6  7  8  9 10 11 12 13 14 15 16
Kick   [ ][ ][ ][ ]  [ ][ ][ ][ ]  [ ][ ][ ][ ]  [ ][ ][ ][ ]
Snare  [ ][ ][ ][ ]  [ ][ ][ ][ ]  [ ][ ][ ][ ]  [ ][ ][ ][ ]
HiHat  [ ][ ][ ][ ]  [ ][ ][ ][ ]  [ ][ ][ ][ ]  [ ][ ][ ][ ]
Tom1   [ ][ ][ ][ ]  [ ][ ][ ][ ]  [ ][ ][ ][ ]  [ ][ ][ ][ ]
...
```

**Specifications:**
- Grid layout: CSS Grid, channels (rows) x steps (columns)
- Default: 16 steps (one bar of 4/4 at 16th note resolution)
- Configurable: 8 steps (8th notes), 12 steps (triplets/12/8), 16 steps (16th notes), 24 steps (shuffle)
- Beat grouping adapts to subdivision: groups of 4 (16ths), groups of 3 (triplets), groups of 6 (6/8)
- Step buttons: `var(--step-size)` x `var(--step-size)` (36px)
- Step gap: `var(--step-gap)` (3px)
- Beat group gap: `var(--step-group-gap)` (8px) — visual separator every 4 steps
- Step off: `var(--bg-elevated)`, border: `var(--step-radius)` solid `var(--border-default)`, opacity 0.4
- Step on: Full drum channel color (e.g., `var(--drum-kick)`) with subtle glow
- Step hover: border color brightens to channel color
- Playback cursor: Full-height column highlight, `rgba(255,255,255,0.05)` background, moves per step
- Channel labels: Left column, `var(--text-sm)`, `var(--font-primary)`, color-coded LED indicator

**Channel Row (left side):**
```
[LED ●] [Kick    ] [vol knob] [mute]
```
- LED: `var(--led-size)` (8px) circle, channel color, glow when active
- Name: `var(--text-sm)`, truncate with ellipsis
- Volume knob: `var(--knob-size-sm)` (28px)
- Mute button: 20px toggle, dims channel when active

---

## 4. Knobs

Rotary knob control inspired by DAW mixer knobs.

**Specifications:**
- Sizes: `--knob-size-sm` (28px), `--knob-size-md` (36px), `--knob-size-lg` (48px)
- Appearance: Circular, dark metallic gradient, subtle 3D bevel
- Indicator: Single line from center, `var(--accent-primary)` or channel color
- Arc: SVG arc stroke showing current value, 270-degree range (7 o'clock to 5 o'clock)
- Arc color: `var(--accent-primary)` or contextual color
- Arc track: `var(--border-default)` (unfilled portion)
- Interaction: Click + drag vertically (up = increase), scroll wheel, double-click reset
- Value tooltip: Appears above knob on interaction, `var(--font-mono)`, `var(--text-xs)`

---

## 5. LED Indicators

Small circular indicators for status display (MIDI connected, recording, beat sync).

**States:**

| State | Background | Box-shadow | Animation |
|-------|-----------|------------|-----------|
| Off | `var(--gray-700)` | `inset 0 1px 2px rgba(0,0,0,0.5)` | None |
| Active | Channel/status color | `0 0 var(--led-glow) <color>` | None |
| Blinking | Alternating on/off | As active | `blink 1s step-start infinite` |
| Pulsing | Status color | As active | `pulse 1.5s ease-in-out infinite` |
| Beat sync | Flash on downbeat | As active | `flash 100ms ease-out` |

**Size:** `var(--led-size)` (8px), border-radius: `var(--radius-full)`

---

## 6. VU Meter

Vertical level meter for accuracy feedback, velocity display, and audio levels.

**Structure (segmented, bottom to top):**
```
[  ] Red      (clip zone)
[  ] Orange
[  ] Yellow
[  ] Yellow
[  ] Green
[  ] Green
[  ] Green
[  ] Green    (normal zone)
```

**Specifications:**
- Width: `var(--meter-width)` (8px per channel)
- Segments: `var(--meter-segments)` (20)
- Segment gap: `var(--meter-segment-gap)` (1px)
- Color gradient: `--meter-green` → `--meter-yellow` → `--meter-orange` → `--meter-red`
- Inactive segments: opacity 0.15
- Active segments: opacity 1.0
- Peak hold: Bright 1px line, fast attack (5ms), slow release (300ms decay)
- Background: `var(--bg-base)`
- Border-radius: `var(--radius-1)` (2px)

---

## 7. Cards

Container for content sections (lessons, exercises, videos).

**Specifications:**
- Background: `var(--bg-elevated)`
- Border: 1px solid `var(--border-default)`
- Border-radius: `var(--card-radius)` (`var(--radius-3)`, 6px)
- Padding: `var(--card-padding)` (`var(--space-4)`, 16px)
- Shadow: `var(--shadow-1)` in dark theme, `var(--shadow-2)` in light theme
- Hover (if interactive): border-color transitions to `var(--border-strong)`, shadow increases

---

## 8. Buttons

### Primary Button
- Background: `var(--accent-primary)`
- Text: white (#FFFFFF)
- Border-radius: `var(--radius-2)` (4px)
- Height: 36px (default), 44px (large)
- Padding: 0 `var(--space-4)`
- Font: `var(--text-sm)`, `var(--weight-semibold)`
- Hover: `var(--accent-primary-hover)`
- Active: `var(--accent-primary-dim)`
- Focus: 2px offset ring, `var(--border-focus)`

### Secondary Button
- Background: transparent
- Text: `var(--text-primary)`
- Border: 1px solid `var(--border-strong)`
- Hover: `var(--bg-hover)` background

### Ghost Button (Icon-only)
- Background: transparent
- Icon: `var(--text-secondary)`
- Hover: `var(--bg-hover)` background, icon brightens to `var(--text-primary)`
- Used for: transport controls, toolbar actions

### Destructive Button
- Background: `var(--color-error)`
- Text: white
- Hover: darkened error color

---

## 9. Input Fields

- Height: 36px
- Background: `var(--input-bg)`
- Border: 1px solid `var(--input-border)`
- Border-radius: `var(--radius-2)`
- Text: `var(--input-text)`, `var(--text-sm)`
- Placeholder: `var(--input-placeholder)`
- Focus: border-color `var(--input-focus)`, box-shadow `0 0 0 2px rgba(accent, 0.2)`
- Padding: 0 `var(--space-3)`

---

## 10. Practice Accuracy Indicator

Visual feedback showing timing accuracy during MIDI practice.

**Specifications:**
- Appears as an overlay on the step sequencer or as a dedicated feedback strip
- Per-hit indicator:
  - Perfect: `var(--accuracy-perfect)`, green flash + subtle particle effect
  - Great: `var(--accuracy-great)`, green indicator
  - Good: `var(--accuracy-good)`, gold indicator
  - Off: `var(--accuracy-off)`, orange indicator, shifted left/right to show early/late
  - Miss: `var(--accuracy-miss)`, red X marker
- Combo counter: `var(--font-mono)`, `var(--text-xl)`, pulses on increment
- Average accuracy: VU meter-style bar, color based on aggregate score

---

## 11. Video Player Card

For YouTube embed integration.

**Structure:**
```
+--[Video Card]----------------------------+
| [YouTube iFrame Embed - 16:9]             |
|                                           |
| Video Title                               |
| Channel Name  •  Duration                 |
| [Tags: Rock, Intermediate, No Drums]      |
| [Add to Playlist] [Practice Along]        |
+-------------------------------------------+
```

**Specifications:**
- Aspect ratio: 16:9 for iframe container
- Card: standard card tokens
- Title: `var(--text-base)`, `var(--weight-semibold)`
- Metadata: `var(--text-sm)`, `var(--text-secondary)`
- Tags: pill-shaped, `var(--radius-full)`, `var(--bg-overlay)` background, `var(--text-xs)`

---

## 12. Chat / LLM Interface

For lesson planning conversations with the LLM.

**Structure:**
```
+--[Chat Panel]-------------------------------+
| Lesson Planner                               |
|----------------------------------------------|
| [AI]  Here's your lesson plan for this week: |
|       1. Warm-up: Single stroke rolls...     |
|                                               |
| [You] Can we focus more on paradiddles?       |
|                                               |
| [AI]  Of course! Let me adjust...            |
|       (streaming response)                    |
|----------------------------------------------|
| [Message input field              ] [Send ▶] |
+----------------------------------------------+
```

**Specifications:**
- AI messages: `var(--bg-elevated)` background, left-aligned, `var(--radius-3)` bubble
- User messages: `var(--accent-primary-dim)` background, right-aligned
- Message text: `var(--text-base)`, `var(--leading-normal)`
- Streaming indicator: Pulsing dots animation (`var(--duration-slower)`)
- Input: Full-width, `var(--input-bg)`, with send button `var(--accent-primary)`
- Max width: 720px, centered

---

## 13. Progress Visualizations

### Practice Heat Map (GitHub-style calendar)
- Grid: 52 weeks x 7 days
- Cell size: 12px x 12px, gap 2px
- No practice: `var(--bg-elevated)`
- Light practice: `var(--green-800)`
- Moderate: `var(--green-600)`
- Heavy: `var(--green-400)`
- Streak: `var(--green-200)`

### Tempo Timeline
- Line chart showing clean max tempo per rudiment over time
- Background: `var(--bg-surface)`
- Grid lines: `var(--border-default)`
- Data line: drum channel color, 2px stroke
- Points: 6px circles on data points
- Axis labels: `var(--text-xs)`, `var(--font-mono)`, `var(--text-tertiary)`

### Session Summary Card
- Card with horizontal score bar (0-100%)
- Color gradient matching accuracy colors
- Stats grid: Duration, Accuracy, Max Combo, BPM
- Personal best badge: `var(--accent-primary)` background pill
