# Teenage Engineering Theme Specification

> Comprehensive design spec for implementing a Teenage Engineering-inspired theme in DrumFlow.
> This document catalogs the TE design language and maps it to concrete CSS tokens, component styles, and interaction patterns.

---

## Table of Contents

1. [Design Philosophy](#1-design-philosophy)
2. [Color System](#2-color-system)
3. [Typography](#3-typography)
4. [Spacing & Grid](#4-spacing--grid)
5. [Borders, Shadows & Corners](#5-borders-shadows--corners)
6. [Component Styles](#6-component-styles)
7. [Knobs & Dials](#7-knobs--dials)
8. [Step Sequencer Adaptations](#8-step-sequencer-adaptations)
9. [Micro-Interactions & Motion](#9-micro-interactions--motion)
10. [Screen UI Inspiration](#10-screen-ui-inspiration)
11. [Layout Patterns](#11-layout-patterns)
12. [Dark & Light Variants](#12-dark--light-variants)
13. [Implementation Plan](#13-implementation-plan)
14. [Reference Sources](#14-reference-sources)

---

## 1. Design Philosophy

### Core Principles (from Jesper Kouthoofd, TE founder)

Teenage Engineering's design language is built on these pillars:

1. **Limitation as Liberation** -- Deliberately constrained palettes and shapes. Kouthoofd uses RAL colors (a 40-color industrial scale) instead of Pantone's thousands, saying the constraint speeds decisions and strengthens expression.

2. **Design as Interface** -- Every visual element must serve a purpose. "Wordy parameters and complex menu systems are replaced with imaginative scenes and interactive imagery." The screen is a window into the instrument, not a manual.

3. **Playfulness as Professionalism** -- The company's roots in game design (Netbaby, pre-TE) mean the experience is treated as a game first. "It should be like playing a game, rather than practicing a piano. It invites questions, curiosity, and playfulness."

4. **German Precision + Italian Passion** -- Kouthoofd works with "simple geometric shapes, RAL colors, and German industrial standards" but tempers this with Italian sculptural warmth. The result is functional minimalism that never feels sterile.

5. **Lowercase Democracy** -- TE writes everything in lowercase, rejecting capitalization as "an old-fashioned way of thinking about communication." This flattens visual hierarchy, creating a quiet, egalitarian typographic voice.

6. **Semantic Color** -- Colors carry meaning across all products. Orange/red = recording. The four OP-1 encoders (blue, green, white, orange) map directly to on-screen parameter groups. Color is never decorative.

### Shape-to-Color Associations (TE's Universal Visual Vocabulary)

| Shape    | Color  | Meaning                     |
|----------|--------|-----------------------------|
| Triangle | Yellow | Warning, attention, caution |
| Square   | Blue   | Structure, information      |
| Circle   | Red    | Action, recording, stop     |

---

## 2. Color System

### 2.1 TE Product Colors (OP-1 Encoder Palette)

These are the four functional colors from the OP-1's color-coded encoder system, sourced from community-extracted palettes and cross-referenced with product imagery:

| Role           | Hex       | RGB             | Usage                          |
|----------------|-----------|-----------------|--------------------------------|
| Encoder Blue   | `#00D5F4` | (0, 213, 244)   | Synth mode, parameter group 1  |
| Encoder Green  | `#00F44E` | (0, 244, 78)    | Tape mode, parameter group 2   |
| Encoder Orange | `#F26200` | (242, 98, 0)    | Mixer controls, parameter grp 4|
| Encoder White  | `#FFFFF6` | (255, 255, 246) | Neutral, parameter group 3     |

### 2.2 TE Mode Colors (OP-1 Interface Modes)

| Mode    | Hex       | RGB             | Context                |
|---------|-----------|-----------------|------------------------|
| Synth   | `#1270B8` | (18, 112, 184)  | Synthesis engines       |
| Drum    | `#CE2021` | (206, 32, 33)   | Drum machine / patterns |
| Tape    | `#1AA167` | (26, 161, 103)  | Recording / tape deck   |
| Mixer   | `#FFC003` | (255, 192, 3)   | Mixing / levels         |
| Neutral | `#BDBDBD` | (189, 189, 189) | Inactive / disabled     |

### 2.3 TE Website Colors & CSS (extracted from teenageengineering.com)

| Token             | Light Pages | Dark Pages (designs/) |
|-------------------|-------------|-----------------------|
| Background        | `#F0F0EF`   | `#0F0E12`             |
| Alt Background    | `#E5E5E5`   | `#0F0E12`             |
| Text Primary      | `#0F0E12`   | `#E5E5E5`             |

#### Confirmed TE Website CSS Architecture

From direct extraction of teenageengineering.com:

- **Fonts**: Two custom `@font-face` declarations -- "Univers Next W02 Light" and "UniversNW01-23 0BThin" (both WOFF, Monotype licensed)
- **Grid class**: `ls-12-980-45-10-10-react` → 12 columns, 980px max, 45px margin, 10px gutter, 10px base height
- **Font sizing**: Uses `calc()` formulas based on `--client-width` CSS variable:
  - Small (s): ~0.92% viewport width
  - Medium (m): ~1.33% viewport width
  - Large (l): ~2.76% viewport width
  - XL: ~3.67% viewport width
- **No box-shadow**: Zero shadow declarations in the site CSS
- **No border-radius**: No rounded corners on any structural elements
- **No gradients**: Flat solid colors only
- **Breakpoint**: Single media query at `max-width: 980px`

#### CSS-OP1 Enclosure Colors (confirmed)

From the pure CSS/HTML OP-1 recreation:
- **Enclosure body**: `#f0f0f5` (very close to TE website `#F0F0EF`)
- **Inner body**: `#000` with `2px solid #000` border
- **Screen**: `#000` background, `#fff` text
- **Buttons**: `#fffafa` (snow white), `1px solid #bbb`
- **Shadow**: `10px 10px 0px #888888` (hard offset shadow, no blur)
- **Enclosure radius**: `35px` (physical product corners), inner body: `5px`

### 2.4 DrumFlow TE Theme Tokens

Mapping the TE language onto DrumFlow's existing token architecture:

```css
:root[data-theme="te-dark"] {
  /* --- Backgrounds --- */
  --bg-base:       #0F0E12;    /* TE near-black */
  --bg-surface:    #1A1A20;    /* slightly elevated */
  --bg-elevated:   #252530;    /* cards, panels */
  --bg-overlay:    #30303C;    /* dropdowns, modals */
  --bg-hover:      #3A3A48;    /* hover states */
  --bg-active:     #454554;    /* pressed states */

  /* --- Text --- */
  --text-primary:   #E5E5E5;   /* TE light gray */
  --text-secondary: #A0A0AA;   /* subdued */
  --text-tertiary:  #6E6E7A;   /* hints */
  --text-disabled:  #4A4A55;   /* disabled */

  /* --- Borders --- */
  --border-default: #2A2A35;   /* subtle structure */
  --border-strong:  #454554;   /* emphasis */
  --border-focus:   #F26200;   /* TE orange focus */

  /* --- Accent (TE Orange) --- */
  --accent-primary:       #F26200;   /* TE encoder orange */
  --accent-primary-hover: #FF7A1A;   /* lighter on hover */
  --accent-primary-dim:   #CC5200;   /* pressed / dimmed */

  /* --- Functional Colors (TE Mode Colors) --- */
  --color-success:     #1AA167;  /* TE tape green */
  --color-success-dim: #148050;
  --color-warning:     #FFC003;  /* TE mixer yellow */
  --color-warning-dim: #CC9900;
  --color-error:       #CE2021;  /* TE drum red */
  --color-error-dim:   #A01A1A;
  --color-info:        #1270B8;  /* TE synth blue */
  --color-info-dim:    #0E5A94;

  /* --- Encoder Colors (for parameter groups & accents) --- */
  --te-blue:   #00D5F4;
  --te-green:  #00F44E;
  --te-orange: #F26200;
  --te-white:  #FFFFF6;

  /* --- Input --- */
  --input-bg:          #1A1A20;
  --input-border:      #2A2A35;
  --input-focus:       #F26200;
  --input-text:        #E5E5E5;
  --input-placeholder: #6E6E7A;

  /* --- Scrollbar --- */
  --scrollbar-track:       #0F0E12;
  --scrollbar-thumb:       #30303C;
  --scrollbar-thumb-hover: #454554;

  /* --- Misc --- */
  --text-on-accent: #FFFFFF;
  --shadow-color:   rgba(0, 0, 0, 0.6);
  --focus-ring-color: rgba(242, 98, 0, 0.25);
}
```

### 2.5 TE Light Variant

```css
:root[data-theme="te-light"] {
  /* --- Backgrounds --- */
  --bg-base:       #F0F0EF;    /* TE warm off-white */
  --bg-surface:    #FFFFFF;
  --bg-elevated:   #FFFFFF;
  --bg-overlay:    #FFFFFF;
  --bg-hover:      #E5E5E5;    /* TE alt background */
  --bg-active:     #D8D8D8;

  /* --- Text --- */
  --text-primary:   #0F0E12;   /* TE near-black */
  --text-secondary: #555560;
  --text-tertiary:  #8A8A94;
  --text-disabled:  #B0B0BA;

  /* --- Borders --- */
  --border-default: #D8D8D8;
  --border-strong:  #B0B0BA;
  --border-focus:   #F26200;

  /* --- Accent --- */
  --accent-primary:       #F26200;
  --accent-primary-hover: #E55A00;
  --accent-primary-dim:   #CC5200;

  /* --- Functional Colors --- */
  --color-success:     #1AA167;
  --color-success-dim: #148050;
  --color-warning:     #FFC003;
  --color-warning-dim: #CC9900;
  --color-error:       #CE2021;
  --color-error-dim:   #A01A1A;
  --color-info:        #1270B8;
  --color-info-dim:    #0E5A94;

  /* --- Encoder Colors --- */
  --te-blue:   #00D5F4;
  --te-green:  #00F44E;
  --te-orange: #F26200;
  --te-white:  #FFFFF6;

  /* --- Input --- */
  --input-bg:          #FFFFFF;
  --input-border:      #D8D8D8;
  --input-focus:       #F26200;
  --input-text:        #0F0E12;
  --input-placeholder: #8A8A94;

  /* --- Scrollbar --- */
  --scrollbar-track:       #F0F0EF;
  --scrollbar-thumb:       #C0C0CA;
  --scrollbar-thumb-hover: #A0A0AA;

  /* --- Misc --- */
  --text-on-accent: #FFFFFF;
  --shadow-color:   rgba(0, 0, 0, 0.12);
  --focus-ring-color: rgba(242, 98, 0, 0.2);
}
```

---

## 3. Typography

### 3.1 TE Typography Reference

| Property       | TE Website Value                      | Notes                                       |
|----------------|---------------------------------------|---------------------------------------------|
| Font Family    | `UniversTE20T`, `UniversTE40L`        | Custom Univers variants (licensed)          |
| Fallback       | `UnicodeT`, `UnicodeL`                | Unicode-range fallbacks                     |
| Weight         | 300 (Light)                           | Consistently light across the site          |
| Body Size      | 18px / 20px line-height               | `.content-1` class                          |
| Display Size   | 36px / 40px line-height               | `.content-2` class                          |
| Text Color     | `#0F0E12`                             | Near-black on light backgrounds             |
| Text Transform | none (lowercase preference)           | Brand identity: no capitals                 |
| Letter Spacing | normal                                | Standard tracking                           |

Teenage Engineering also holds a design patent (D740355) for a custom typeface ("Opfont"), used internally on product displays. The patent references Univers Std Ultra Condensed and Helvetica Neue Std Condensed as prior art, suggesting a condensed neo-grotesque style.

The typeface "Power Grotesk" was used for the Rabbit R1 product (designed by TE).

### 3.2 DrumFlow TE Theme Typography

Since Univers is a licensed commercial font, we use visually compatible alternatives:

```css
:root[data-theme^="te-"] {
  /* Primary: Light-weight neo-grotesque sans-serif */
  --font-primary: 'Inter', 'Univers', -apple-system, BlinkMacSystemFont,
                  'Segoe UI', 'Helvetica Neue', Arial, sans-serif;

  /* Mono: Clean monospace for values, meters, sequencer */
  --font-mono: 'JetBrains Mono', 'SF Mono', 'Consolas', 'Fira Code', monospace;

  /* --- Weight: TE uses predominantly light weights --- */
  --weight-regular:  300;    /* TE default is 300 (Light) */
  --weight-medium:   400;    /* Used for subtle emphasis */
  --weight-semibold: 500;    /* Headings, labels */
  --weight-bold:     600;    /* Rare, only key actions */

  /* --- Sizes: Based on TE's proportional system --- */
  --text-xs:   0.6875rem;   /* 11px - metadata, timestamps */
  --text-sm:   0.8125rem;   /* 13px - secondary labels */
  --text-base: 0.9375rem;   /* 15px - body text */
  --text-lg:   1.125rem;    /* 18px - matches TE .content-1 */
  --text-xl:   1.3125rem;   /* 21px - section headers */
  --text-2xl:  1.5rem;      /* 24px - page titles */
  --text-3xl:  2rem;        /* 32px - hero / display */
  --text-4xl:  2.25rem;     /* 36px - matches TE .content-2 */

  /* --- Line Heights --- */
  --leading-tight:   1.15;   /* Display text, headings */
  --leading-normal:  1.4;    /* Body text */
  --leading-relaxed: 1.6;    /* Long-form, descriptions */

  /* --- Letter Spacing --- */
  --tracking-tight:   -0.01em;  /* Large headings */
  --tracking-normal:   0em;     /* Body text (TE default) */
  --tracking-wide:     0.04em;  /* ALL-CAPS labels (rare) */

  /* --- Text Transform: TE preference --- */
  /* Apply text-transform: lowercase to headings, nav items, buttons */
}
```

### 3.3 Typography Rules

- **All UI labels, navigation items, and buttons** should be lowercase (matching TE's brand identity)
- **Exception**: User-generated content (rudiment names from data, lesson text from LLM) retains original casing
- **Headings**: Use `--weight-semibold` (500) at most; avoid bold (700+)
- **Numbers and values** (BPM, accuracy percentages, timing values): Use `--font-mono`
- **No text-shadow** on body text; TE aesthetics are flat and clean

---

## 4. Spacing & Grid

### 4.1 TE Website Grid System

| Property      | Value       | Notes                                |
|---------------|-------------|--------------------------------------|
| Max Width     | 980px       | Content container                    |
| Columns       | 12          | Standard grid                        |
| Column Width  | ~65px       | Calculated proportionally            |
| Margin        | 45px        | Page edge margins                    |
| Gutter        | 10px        | Between columns                      |
| Base Height   | 10px        | Vertical rhythm unit                 |

### 4.2 DrumFlow TE Theme Spacing

Retain the existing 4px-based scale (which is compatible with TE's 10px gutter / proportional system), but adjust the feel toward more generous whitespace:

```css
:root[data-theme^="te-"] {
  /* Spacing scale (unchanged from base tokens but usage shifts) */
  --space-0: 0px;
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 24px;
  --space-6: 32px;
  --space-7: 48px;
  --space-8: 64px;

  /* TE-specific: more generous card padding */
  --card-padding: var(--space-5);   /* 24px vs current 16px */
  --card-radius:  var(--radius-2);  /* 4px - more industrial */

  /* Sidebar */
  --sidebar-width: 220px;      /* slightly narrower, more TE-like */
}
```

### 4.3 Whitespace Philosophy

TE's design uses significantly more whitespace than typical DAW/music interfaces. Key principles:

- **Section gaps**: Use `--space-7` (48px) between major page sections
- **Card gaps**: Use `--space-4` (16px) between cards in a grid
- **Internal padding**: Cards use `--space-5` (24px) padding
- **Text spacing**: Paragraphs separated by `--space-4` (16px)
- **Minimal visual clutter**: Prefer whitespace over dividers

---

## 5. Borders, Shadows & Corners

### 5.1 TE Visual Characteristics

TE's physical products feature sharp, industrial edges with minimal rounding. Their website uses virtually no visible borders or shadows -- relying on whitespace, background color differences, and typography hierarchy to create structure.

### 5.2 Border Tokens

```css
:root[data-theme^="te-"] {
  /* Sharper corners - industrial feel */
  --radius-1:    1px;    /* nearly sharp */
  --radius-2:    3px;    /* default for cards, inputs */
  --radius-3:    4px;    /* buttons */
  --radius-4:    6px;    /* modals, larger panels */
  --radius-full: 9999px; /* pills, toggles */

  /* Thinner, more structural borders */
  /* Default border: 1px solid var(--border-default) */
  /* TE prefers NO borders when possible; use bg color contrast */
}
```

### 5.3 Shadow Tokens

TE design is notably flat. Shadows, when present, are extremely subtle:

```css
:root[data-theme^="te-"] {
  /* Minimal shadows - TE is almost completely flat */
  --shadow-1: 0 1px 2px var(--shadow-color);
  --shadow-2: 0 2px 6px var(--shadow-color);
  --shadow-3: 0 4px 12px var(--shadow-color);

  /* Glows: TE-colored rather than generic */
  --glow-primary: 0 0 6px rgba(242, 98, 0, 0.2);
  --glow-success: 0 0 6px rgba(26, 161, 103, 0.2);
  --glow-error:   0 0 6px rgba(206, 32, 33, 0.2);
}
```

### 5.4 Key Principles

- **Prefer flat over elevated**: Cards should use background color differences, not box-shadow
- **Borders are structural, not decorative**: Use `1px solid` borders sparingly, only to delineate input fields and table cells
- **Focus rings**: Use `outline: 2px solid var(--accent-primary)` with `outline-offset: 2px` (clear, functional, TE-like)
- **No gradient backgrounds**: TE never uses CSS gradients on surfaces

---

## 6. Component Styles

### 6.1 Buttons

TE buttons on their physical products (Pocket Operators, EP-133) are tactile, mechanical, and satisfying. Their website buttons are minimal and flat. The DrumFlow TE theme should merge both: flat styling with a subtle 3D press effect.

**Primary Button:**

```css
.te-btn-primary {
  background: var(--accent-primary);       /* #F26200 */
  color: var(--text-on-accent);
  border: none;
  border-radius: var(--radius-3);          /* 4px */
  padding: 10px 20px;
  font-family: var(--font-primary);
  font-size: var(--text-sm);               /* 13px */
  font-weight: var(--weight-medium);       /* 400 */
  text-transform: lowercase;
  letter-spacing: var(--tracking-normal);
  cursor: pointer;
  transition: all var(--duration-fast) var(--ease-default);
  box-shadow: 0 2px 0 var(--accent-primary-dim);  /* bottom edge */
  position: relative;
  top: 0;
}

.te-btn-primary:hover {
  background: var(--accent-primary-hover);
  box-shadow: 0 2px 0 var(--accent-primary-dim);
}

.te-btn-primary:active {
  top: 2px;
  box-shadow: 0 0 0 var(--accent-primary-dim);    /* shadow collapses */
  transition-duration: var(--duration-instant);
}
```

**Secondary Button (Ghost):**

```css
.te-btn-secondary {
  background: transparent;
  color: var(--text-primary);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-3);
  padding: 10px 20px;
  font-family: var(--font-primary);
  font-size: var(--text-sm);
  font-weight: var(--weight-medium);
  text-transform: lowercase;
  cursor: pointer;
  transition: all var(--duration-fast) var(--ease-default);
}

.te-btn-secondary:hover {
  background: var(--bg-hover);
  border-color: var(--text-tertiary);
}

.te-btn-secondary:active {
  background: var(--bg-active);
}
```

**Icon Button (Transport Controls, etc.):**

```css
.te-btn-icon {
  background: var(--bg-elevated);
  color: var(--text-secondary);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-full);       /* circular */
  width: var(--transport-btn-size);        /* 36px */
  height: var(--transport-btn-size);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all var(--duration-fast) var(--ease-default);
}

.te-btn-icon:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
}

.te-btn-icon.active {
  background: var(--accent-primary);
  color: var(--text-on-accent);
  border-color: var(--accent-primary);
}
```

### 6.2 Inputs

TE's inputs are minimal -- thin borders, generous padding, clean.

```css
.te-input {
  background: var(--input-bg);
  color: var(--input-text);
  border: 1px solid var(--input-border);
  border-radius: var(--radius-2);          /* 3px */
  padding: 10px 14px;
  font-family: var(--font-primary);
  font-size: var(--text-base);
  font-weight: var(--weight-regular);      /* 300 */
  outline: none;
  transition: border-color var(--duration-fast) var(--ease-default);
}

.te-input:focus {
  border-color: var(--input-focus);
  outline: 2px solid var(--focus-ring-color);
  outline-offset: 1px;
}

.te-input::placeholder {
  color: var(--input-placeholder);
  font-weight: var(--weight-regular);
}
```

### 6.3 Toggle Switch

Inspired by TE's physical switches -- binary, decisive, minimal:

```css
.te-toggle {
  width: 44px;
  height: 24px;
  background: var(--bg-active);
  border-radius: var(--radius-full);
  border: 1px solid var(--border-default);
  position: relative;
  cursor: pointer;
  transition: background var(--duration-normal) var(--ease-default);
}

.te-toggle.on {
  background: var(--accent-primary);
  border-color: var(--accent-primary);
}

.te-toggle .thumb {
  width: 18px;
  height: 18px;
  background: #FFFFFF;
  border-radius: var(--radius-full);
  position: absolute;
  top: 2px;
  left: 2px;
  transition: transform var(--duration-normal) var(--ease-default);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

.te-toggle.on .thumb {
  transform: translateX(20px);
}
```

### 6.4 Dropdown / Select

```css
.te-select {
  background: var(--input-bg);
  color: var(--input-text);
  border: 1px solid var(--input-border);
  border-radius: var(--radius-2);
  padding: 10px 36px 10px 14px;    /* room for chevron */
  font-family: var(--font-primary);
  font-size: var(--text-base);
  font-weight: var(--weight-regular);
  appearance: none;
  cursor: pointer;
  transition: border-color var(--duration-fast) var(--ease-default);
  /* Chevron icon via background-image or ::after pseudo-element */
}

.te-select:focus {
  border-color: var(--input-focus);
  outline: 2px solid var(--focus-ring-color);
  outline-offset: 1px;
}
```

### 6.5 Slider / Range

TE's physical devices use rotary encoders, not sliders. For on-screen ranges (volume, BPM), use a minimal track with an accent-colored fill:

```css
.te-slider {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 4px;
  background: var(--bg-active);
  border-radius: 2px;
  outline: none;
}

.te-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 16px;
  height: 16px;
  background: var(--accent-primary);
  border: 2px solid var(--bg-base);
  border-radius: var(--radius-full);
  cursor: pointer;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
  transition: transform var(--duration-fast) var(--ease-default);
}

.te-slider::-webkit-slider-thumb:hover {
  transform: scale(1.15);
}

.te-slider::-webkit-slider-thumb:active {
  transform: scale(0.95);
}
```

### 6.6 Cards

```css
.te-card {
  background: var(--bg-surface);
  border: 1px solid var(--border-default);
  border-radius: var(--card-radius);
  padding: var(--card-padding);
  transition: border-color var(--duration-normal) var(--ease-default);
}

.te-card:hover {
  border-color: var(--border-strong);
}

/* No box-shadow on cards - TE is flat */
```

### 6.7 Toast Notifications

```css
.te-toast {
  background: var(--bg-elevated);
  border: 1px solid var(--border-default);
  border-left: 3px solid var(--accent-primary); /* color varies by type */
  border-radius: var(--radius-2);
  padding: var(--space-3) var(--space-4);
  font-family: var(--font-primary);
  font-size: var(--text-sm);
  font-weight: var(--weight-regular);
  color: var(--text-primary);
  /* Left border color: success=--color-success, error=--color-error, etc. */
}
```

---

## 7. Knobs & Dials

### 7.1 TE Knob Reference

TE's physical encoders are signature design elements -- small, color-coded, with detents. The OP-1 has four knobs in blue, green, white, orange that map to on-screen parameters. The OP-1 Field updated these to blue, ochre, gray, orange.

On-screen, TE represents knob values through:
- Arc/ring indicators (showing current value as a colored arc)
- Numeric readouts (in monospace type)
- Responsive, real-time vector graphics

#### CSS-OP1 Knob Colors (confirmed from CSS recreation)

These colors come from the pure CSS/HTML OP-1 recreation (granieri/CSS-OP1):

| Knob | CSS Color  | Description          |
|------|-----------|----------------------|
| 1    | `#99ccff` | Light blue (encoder) |
| 2    | `#70db70` | Green (encoder)      |
| 3    | `#fff`    | White (encoder)      |
| 4    | `#ffb84d` | Orange (encoder)     |

The outer knob ring uses `#ddd` (light gray) with `border-radius: 100%`. Buttons use `#fffafa` (snow white) with `1px solid #bbb` border. The enclosure body is `#f0f0f5` with `border-radius: 35px` and `box-shadow: 10px 10px 0px #888888`.

### 7.2 DrumFlow Knob Implementation

```css
.te-knob {
  width: var(--knob-size-md);      /* 36px */
  height: var(--knob-size-md);
  border-radius: var(--radius-full);
  background: var(--bg-elevated);
  border: 2px solid var(--border-strong);
  position: relative;
  cursor: grab;
  transition: border-color var(--duration-fast) var(--ease-default);
}

.te-knob:hover {
  border-color: var(--text-tertiary);
}

.te-knob:active {
  cursor: grabbing;
  border-color: var(--accent-primary);
}

/* Knob indicator dot */
.te-knob .indicator {
  width: 4px;
  height: 4px;
  background: var(--accent-primary);
  border-radius: var(--radius-full);
  position: absolute;
  top: 4px;
  left: 50%;
  transform: translateX(-50%);
  /* Rotate via JS based on value: transform: rotate(Xdeg) */
}

/* Value arc ring (SVG-based) */
.te-knob-arc {
  stroke: var(--accent-primary);
  stroke-width: 3;
  stroke-linecap: round;
  fill: none;
  /* Arc length controlled via stroke-dasharray / stroke-dashoffset */
}

.te-knob-arc-track {
  stroke: var(--bg-active);
  stroke-width: 3;
  fill: none;
}
```

### 7.3 Color-Coded Knobs for Parameter Groups

Following TE's encoder color system, knobs controlling different parameter groups should use distinct colors:

```css
.te-knob[data-group="1"] { --knob-color: var(--te-blue);   }
.te-knob[data-group="2"] { --knob-color: var(--te-green);  }
.te-knob[data-group="3"] { --knob-color: var(--te-white);  }
.te-knob[data-group="4"] { --knob-color: var(--te-orange); }

.te-knob[data-group] .indicator {
  background: var(--knob-color);
}

.te-knob[data-group] .te-knob-arc {
  stroke: var(--knob-color);
}
```

---

## 8. Step Sequencer Adaptations

### 8.1 TE Sequencer Reference

- The OP-1 and OP-Z use 16-step sequencers with color-coded visual feedback
- The OP-Z has 29 RGB+W LEDs and 24 white LEDs for step indication
- The EP-133 uses a super-segment hybrid display with 66 custom icons
- Steps light up with varying brightness to indicate velocity/parameter values

### 8.2 DrumFlow Sequencer TE Styling

```css
:root[data-theme^="te-"] {
  --step-size:       34px;
  --step-gap:        2px;     /* tighter gaps, more industrial */
  --step-group-gap:  6px;
  --step-radius:     2px;     /* nearly square */
  --led-size:        6px;
}

/* Step cells: TE industrial flat style */
.te-step {
  width: var(--step-size);
  height: var(--step-size);
  background: var(--bg-elevated);
  border: 1px solid var(--border-default);
  border-radius: var(--step-radius);
  cursor: pointer;
  transition: background var(--duration-instant) var(--ease-default),
              border-color var(--duration-instant) var(--ease-default);
}

.te-step:hover {
  border-color: var(--border-strong);
}

/* Active step: uses drum channel color */
.te-step.active {
  background: var(--channel-color, var(--accent-primary));
  border-color: var(--channel-color, var(--accent-primary));
}

/* Playhead indicator: bright, minimal */
.te-step.current {
  box-shadow: inset 0 0 0 2px var(--text-primary);
}

/* Beat group emphasis (beats 1, 5, 9, 13 get left border) */
.te-step.beat-start {
  border-left: 2px solid var(--border-strong);
}
```

### 8.3 Drum Channel Colors (TE-adjusted)

Map drum channels to TE-inspired colors while retaining recognizability:

```css
:root[data-theme^="te-"] {
  --drum-kick:     #F26200;   /* TE orange */
  --drum-snare:    #00D5F4;   /* TE blue */
  --drum-hihat:    #FFC003;   /* TE mixer yellow */
  --drum-tom-high: #1AA167;   /* TE tape green */
  --drum-tom-mid:  #CE2021;   /* TE drum red */
  --drum-tom-low:  #9370DB;   /* kept purple - no TE equivalent */
  --drum-crash:    #CE2021;   /* TE red */
  --drum-ride:     #1270B8;   /* TE synth blue */
  --drum-aux:      #BDBDBD;   /* TE neutral gray */
}
```

---

## 9. Micro-Interactions & Motion

### 9.1 TE Motion Philosophy

TE's interfaces are responsive but never flashy. The OP-1's AMOLED runs at 60fps with real-time vector graphics, but animations are functional -- they show what is happening, not what looks cool.

Key characteristics:
- **Instant response**: Button presses feel immediate (< 50ms visual feedback)
- **Smooth parameter changes**: Knob values interpolate smoothly
- **No easing bounce**: TE never uses springy/bouncy animations
- **Functional animation only**: Tape reels spin to show recording; mixer levels move to show volume; nothing animates gratuitously

### 9.2 Motion Tokens

```css
:root[data-theme^="te-"] {
  /* Slightly faster timings than default - TE feels snappy */
  --duration-instant: 33ms;    /* 2 frames at 60fps */
  --duration-fast:    80ms;
  --duration-normal:  150ms;
  --duration-slow:    250ms;
  --duration-slower:  400ms;

  /* Linear or subtle ease - no bounce */
  --ease-default: cubic-bezier(0.25, 0.1, 0.25, 1.0);  /* subtle ease-out */
  --ease-in:      cubic-bezier(0.42, 0, 1, 1);
  --ease-out:     cubic-bezier(0, 0, 0.58, 1);
  --ease-bounce:  cubic-bezier(0.25, 0.1, 0.25, 1.0);   /* NO bounce in TE theme */
}
```

### 9.3 Interaction Patterns

**Button Press:**
```
Hover: background-color transition 80ms
Press: translateY(2px) + shadow collapse, 33ms
Release: return to rest, 80ms
```

**Knob Turn:**
```
Rotation: continuous, no transition (direct value mapping via JS)
Value display: opacity fade-in 80ms on interaction start
Value display: opacity fade-out 250ms after 1.5s idle
```

**Page Transition:**
```
Exit: opacity 0, 150ms ease-out
Enter: opacity 1, 150ms ease-out (no transform/slide)
```

**Step Toggle:**
```
On: background-color snap, 33ms (virtually instant)
Off: background-color to rest, 80ms
```

**Toast Notification:**
```
Enter: translateY(-8px) to 0, opacity 0 to 1, 200ms ease-out
Exit: opacity 1 to 0, 150ms ease-out
Auto-dismiss: 4000ms display time
```

**Sidebar Navigation:**
```
Item hover: background-color 80ms
Active indicator: left border or background, 80ms
No sliding or expanding animations
```

---

## 10. Screen UI Inspiration

### 10.1 OP-1 Display Screen Characteristics

The OP-1's 320x160 AMOLED screen at 60fps is one of the most iconic UI designs in music hardware. Key characteristics to translate:

- **Real-time vector graphics**: All elements are drawn as vectors, not bitmaps
- **Color-coded parameter binding**: On-screen elements use the same colors as the physical encoders they respond to (blue, green, white, orange)
- **Pictorial metaphors over text**: Synth engines use evocative imagery (a cow for FM, DNA helix for the DNA engine, oscilloscope waves for Voltage) instead of parameter labels
- **High contrast on black**: Bright colored vectors on true AMOLED black
- **Minimal text**: Numbers in monospace; labels only when absolutely necessary
- **Horizontal layout**: Parameters arranged left-to-right matching the physical knob order

### 10.2 OP-1 Mode Color System for DrumFlow

| OP-1 Mode | Color     | DrumFlow Equivalent        | Usage                         |
|-----------|-----------|----------------------------|-------------------------------|
| Synth     | Blue      | Practice mode              | Practicing patterns           |
| Drum      | Red       | Recording / accuracy red   | Active recording, errors      |
| Tape      | Green     | Play / success             | Playback, correct hits        |
| Mixer     | Yellow    | Settings / configuration   | Adjusting levels, preferences |

### 10.3 EP-133 Display Philosophy

The EP-133's "super segment hybrid display" with 66 custom icons represents TE's approach to information density: every icon has one meaning, no icon is decorative. This maps well to DrumFlow's UI where each rudiment, each function, each state should have a clear, distinct visual identifier.

### 10.4 OP-XY Display Approach

The OP-XY uses a grayscale-only display with red as the sole accent color (for recording and parameter locks). This is an excellent reference for the "TE dark" theme: near-monochrome with a single vivid accent.

### 10.5 Pocket Operator LCD Aesthetic

The Pocket Operator screens draw from Game & Watch LCD aesthetics -- pixel art, segment displays, playful animated characters. While too literal for DrumFlow's main UI, elements of this could enhance:
- Loading states (simple, playful pixel animations)
- Empty states (charming, minimal illustrations)
- Achievement/milestone celebrations

---

## 11. Layout Patterns

### 11.1 TE Website Layout Principles

| Principle          | TE Implementation                           | DrumFlow Adaptation                        |
|--------------------|---------------------------------------------|--------------------------------------------|
| Grid System        | 12-column, 980px max, 45px margins, 10px gutter | 12-column, fluid, 24px margins, 8px gutter |
| Information Density| Very low - generous whitespace              | Medium - more content than TE website but less than a DAW |
| Visual Hierarchy   | Size variation only (not color or weight)   | Size + color for functional modes          |
| Image Handling     | Large, high-quality product shots, minimal text overlay | Clean thumbnails for videos, rudiment diagrams |
| Navigation         | Minimal top nav, text links, no icons       | Sidebar nav with icons + text (music app needs more modes) |
| Responsive         | Breakpoint at 980px, text scales up on mobile | Standard responsive, prioritize practice view on small screens |

### 11.2 Navigation Sidebar (TE-styled)

```css
.te-sidebar {
  width: var(--sidebar-width);
  background: var(--bg-surface);
  border-right: 1px solid var(--border-default);
  padding: var(--space-4) 0;
}

.te-sidebar-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2) var(--space-4);
  color: var(--text-secondary);
  font-size: var(--text-sm);
  font-weight: var(--weight-regular);
  text-transform: lowercase;
  text-decoration: none;
  border-left: 2px solid transparent;
  transition: all var(--duration-fast) var(--ease-default);
}

.te-sidebar-item:hover {
  color: var(--text-primary);
  background: var(--bg-hover);
}

.te-sidebar-item.active {
  color: var(--accent-primary);
  border-left-color: var(--accent-primary);
  background: var(--bg-hover);
  font-weight: var(--weight-medium);
}

.te-sidebar-item i {
  width: 20px;
  text-align: center;
  font-size: var(--text-base);
}
```

### 11.3 Page Layout Structure

```
+--sidebar--+--main-content-----------------------------+
|            | +--page-header---------------------------+ |
| nav items  | | page title (lowercase, --text-2xl)     | |
|            | | subtitle (--text-secondary)             | |
|            | +----------------------------------------+ |
|            |                                           |
|            | +--content-grid--------------------------+ |
|            | | Cards, sequencer, practice area        | |
|            | | 12-column grid, --space-4 gap          | |
|            | +----------------------------------------+ |
|            |                                           |
|            | +--transport-bar-------------------------+ |
|            | | [<<] [>] [||] [rec]  BPM: 120  [knob] | |
|            | +----------------------------------------+ |
+------------+-------------------------------------------+
```

---

## 12. Dark & Light Variants

### 12.1 Theme Switching

The TE theme should provide both dark and light variants:

- **`te-dark`**: Inspired by the OP-1 AMOLED screen and the designs/ page of teenageengineering.com. Near-black backgrounds, light text, colored accents.
- **`te-light`**: Inspired by the main teenageengineering.com product pages. Warm off-white (`#F0F0EF`) background, near-black text (`#0F0E12`), same accent colors.

### 12.2 Sequencer Stays Dark

Following the existing DrumFlow pattern, the step sequencer component should remain dark even in `te-light` theme, as it represents a "screen" or "display" within the app (mirroring how TE's physical products have dark screens in light-colored enclosures):

```css
:root[data-theme="te-light"] {
  --sequencer-bg:   #0F0E12;
  --sequencer-text: #E5E5E5;
}
```

### 12.3 Comparison with Existing Themes

| Token              | Current Dark    | TE Dark      | Current Light | TE Light     |
|--------------------|-----------------|--------------|---------------|--------------|
| `--bg-base`        | `#16161A`       | `#0F0E12`    | `#F2F2F5`     | `#F0F0EF`    |
| `--text-primary`   | `#EBEBEF`       | `#E5E5E5`    | `#1A1A22`     | `#0F0E12`    |
| `--accent-primary` | `#FF6B2B`       | `#F26200`    | `#E55A20`     | `#F26200`    |
| `--radius-3`       | `6px`           | `4px`        | `6px`         | `4px`        |
| `--weight-regular` | `400`           | `300`        | `400`         | `300`        |
| `--font-primary`   | Inter           | Inter (300)  | Inter         | Inter (300)  |
| Buttons            | Rounded, glowy  | Flat, press-down | Same     | Same         |
| Shadows            | Medium depth    | Minimal/none | Light         | Minimal/none |

---

## 13. Implementation Plan

### 13.1 Files to Create/Modify

| File                               | Action | Description                                    |
|------------------------------------|--------|------------------------------------------------|
| `src/styles/theme-te-dark.css`     | Create | TE dark theme token overrides                  |
| `src/styles/theme-te-light.css`    | Create | TE light theme token overrides                 |
| `src/styles/te-components.css`     | Create | TE-specific component style overrides           |
| `src/pages/settings.ts`            | Modify | Add TE theme options to theme selector          |
| `electron/services/settings-store.ts` | Modify | Add `te-dark` and `te-light` to valid themes |
| `src/main.ts`                      | Modify | Import new theme CSS files                      |
| `src/styles/main.css`              | Modify | Import new theme CSS files                      |

### 13.2 Implementation Order

1. **Tokens first**: Create `theme-te-dark.css` and `theme-te-light.css` with all CSS custom property overrides
2. **Test token propagation**: Verify the new theme values cascade correctly through existing components without additional CSS
3. **Component overrides**: Create `te-components.css` for component-level style adjustments (border-radius changes, font-weight changes, text-transform: lowercase, etc.)
4. **Typography audit**: Ensure all UI text respects the lighter font weights and lowercase convention
5. **Sequencer refinement**: Adjust step sequencer sizing, gaps, and colors for the TE aesthetic
6. **Knob components**: If rotary knob UI exists, apply TE color-coding and arc indicators
7. **Motion tuning**: Adjust animation timings per the TE motion tokens
8. **Settings integration**: Wire up theme switching in the settings page
9. **Testing**: Visual regression across all pages in both TE theme variants

### 13.3 Token Override Strategy

Because DrumFlow already uses CSS custom properties via `data-theme`, the TE theme can be implemented as pure token overrides plus a thin component override layer:

```css
/* theme-te-dark.css */
:root[data-theme="te-dark"] {
  /* All --bg-*, --text-*, --accent-*, --border-*, etc. tokens */
  /* Plus typography weight overrides */
  /* Plus motion timing overrides */
  /* Plus radius overrides */
}

/* te-components.css */
:root[data-theme^="te-"] .btn { text-transform: lowercase; }
:root[data-theme^="te-"] h1,
:root[data-theme^="te-"] h2,
:root[data-theme^="te-"] h3 { text-transform: lowercase; }
:root[data-theme^="te-"] .nav-item { text-transform: lowercase; }
/* etc. */
```

---

## 14. Reference Sources

### Official Teenage Engineering

- [teenage.engineering](https://teenage.engineering/) -- Official website (primary visual design reference)
- [teenage.engineering/designs](https://teenage.engineering/designs) -- Designs portfolio (dark theme variant)
- [teenage.engineering/products/op-1](https://teenage.engineering/products/op-1) -- OP-1 Field product page
- [teenage.engineering/guides/op-1/original/layout](https://teenage.engineering/guides/op-1/original/layout) -- OP-1 layout guide (encoder color system)
- [teenage.engineering/guides/ep-133/screen](https://teenage.engineering/guides/ep-133/screen) -- EP-133 screen icon guide
- [teenage.engineering/guides/op-z](https://teenage.engineering/guides/op-z) -- OP-Z guide (LED system)
- [teenage.engineering/guides/tx-6](https://teenage.engineering/guides/tx-6) -- TX-6 guide (monochrome display)

### Design Analysis

- [SFMOMA Interview with Jesper Kouthoofd](https://www.sfmoma.org/read/stay-curious-stay-naive-an-interview-with-teenage-engineering-jesper-kouthoofd/) -- RAL colors, geometric shapes, lowercase identity
- [DesignWanted: Creating from a Design Perspective](https://designwanted.com/teenage-engineering-creating-design-perspective/) -- Dieter Rams influence, design-first approach
- [Why Teenage Engineering is so Cool (Substack)](https://waqasali.substack.com/p/why-teenage-engineering-is-so-cool) -- Design philosophy, playfulness
- [The Product Design of Teenage Engineering (Medium)](https://medium.com/@ihorkostiuk.design/the-product-design-of-teenage-engineering-why-it-works-71071f359a97) -- Why it works analysis
- [SynthHistory: Three Questions with Jesper Kouthoofd](https://www.synthhistory.com/post/three-questions-with-teenage-engineering-founder-jesper-kouthoofd) -- German/Italian blend

### Typography

- [Univers on teenage.engineering (Typ.io)](https://typ.io/s/4ozt) -- UniversTE20T, UniversTE40L specifications
- [Teenage Engineering at Fonts In Use](https://fontsinuse.com/designers/23611/teenage-engineering) -- Font usage catalog
- [Design Patent D740355](https://www.freepatentsonline.com/D740355.html) -- Custom typeface patent

### Color Palettes

- [Teenage Engineering Color Palette (color-hex.com)](https://www.color-hex.com/color-palette/1057593) -- Mode colors: #1270B8, #1AA167, #CE2021, #FFC003, #BDBDBD
- [OP-1 Color Palette (color-hex.com)](https://www.color-hex.com/color-palette/68180) -- Encoder colors: #00D5F4, #00F44E, #FFFFF6, #F26200

### Figma Resources

- [OP-1 Screen Graphics (Figma Community)](https://www.figma.com/community/file/1107218520343060211/op-1-screen-graphics) -- 20 screen redesigns
- [OP-1 Field (Figma Community)](https://www.figma.com/community/file/1156664390467929953/op-1-field) -- Full vector with components
- [TP-7 UI Kit (Figma Community)](https://www.figma.com/community/file/1323746433714424292/tp-7-ui-kit) -- Recorder UI kit

### CSS/Code References

- [CSS-OP1 (GitHub)](https://github.com/granieri/CSS-OP1) -- Pure CSS/HTML OP-1 drawing
- [op1kenobi (GitHub)](https://github.com/alexownejazayeri/op1kenobi) -- React OP-1 simulator
- [Teenage Engineering UI Elements (Uiverse.io)](https://uiverse.io/elements?search=teenage+engineering) -- Community CSS components
- [Teenage Engineering Button (No-Code Supply)](https://www.nocodesupply.co/item/teenage-engineering-button) -- Webflow button component
- [Analog Buttons Cloneable (Webflow)](https://webflow.com/made-in-webflow/website/analog-buttons-cloneable) -- 5 TE-inspired buttons

### Display Specifications

| Product   | Display Type       | Resolution   | Color Depth    |
|-----------|--------------------|-------------|----------------|
| OP-1      | Super AMOLED       | 320 x 160   | 16.7M colors   |
| OP-1 Field| IPS (glass flush)  | High-res    | Full color      |
| OP-XY     | IPS TFT            | 480 x 222   | Grayscale + red |
| TX-6      | Monochrome OLED    | 48 x 64     | Monochrome      |
| TP-7      | Monochrome         | 64 x 32     | Monochrome      |
| EP-133    | Super Segment LCD  | Custom      | LED-lit icons   |
| Pocket Op | Segment LCD        | Custom      | Monochrome      |

---

## Appendix A: Quick Reference -- TE vs DrumFlow Token Mapping

```
TE Website Background (light) :  #F0F0EF  -->  --bg-base (te-light)
TE Website Background (dark)  :  #0F0E12  -->  --bg-base (te-dark)
TE Website Text               :  #0F0E12  -->  --text-primary (te-light)
TE Website Text (dark)        :  #E5E5E5  -->  --text-primary (te-dark)
TE Encoder Orange             :  #F26200  -->  --accent-primary
TE Encoder Blue               :  #00D5F4  -->  --te-blue
TE Encoder Green              :  #00F44E  -->  --te-green
TE Encoder White              :  #FFFFF6  -->  --te-white
TE Mode Blue (Synth)          :  #1270B8  -->  --color-info
TE Mode Green (Tape)          :  #1AA167  -->  --color-success
TE Mode Red (Drum)            :  #CE2021  -->  --color-error
TE Mode Yellow (Mixer)        :  #FFC003  -->  --color-warning
TE Neutral Gray               :  #BDBDBD  -->  --text-disabled (te-light)
TE Font Weight                :  300      -->  --weight-regular
TE Font Family                :  Univers  -->  Inter (fallback)
TE Body Font Size             :  18px     -->  --text-lg
TE Display Font Size          :  36px     -->  --text-4xl
TE Grid Max Width             :  980px    -->  (content max-width)
TE Grid Gutter                :  10px     -->  --space-2 (8px)
TE Grid Margin                :  45px     -->  --space-7 (48px)
TE Border Radius (default)    :  ~3-4px   -->  --radius-2, --radius-3
```

## Appendix B: TE Design "Don'ts"

These are anti-patterns to avoid when implementing the TE theme:

1. **No gradients on surfaces** -- TE uses flat, solid colors only
2. **No heavy box-shadows** -- Maximum subtlety; prefer border-based separation
3. **No bouncy/springy animations** -- All motion is smooth and purposeful
4. **No uppercase text** -- Lowercase throughout (except user data)
5. **No heavy font weights (700+)** -- Maximum weight is 500-600 for emphasis
6. **No decorative borders** -- Borders serve structural purpose only
7. **No neon glows** -- Accent colors are warm (orange) not cool (neon green/blue)
8. **No text-shadow** -- Clean, flat typography
9. **No rounded-everything** -- Use sharp to slightly-rounded corners (2-4px)
10. **No information overload** -- Prefer whitespace over cramming data
