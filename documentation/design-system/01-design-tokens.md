# Design Tokens Specification

## Overview

All visual styling in the app is driven by design tokens implemented as CSS custom properties. **No hardcoded values** are allowed in component styles — every color, spacing, size, radius, shadow, and timing value must reference a token.

The token system is organized in three tiers:
1. **Primitive tokens** — Raw values (colors, sizes) with no semantic meaning
2. **Semantic tokens** — Purposeful aliases (`--color-success`, `--bg-surface`) that reference primitives
3. **Component tokens** — Component-specific overrides (`--step-size`, `--knob-size-md`) that reference semantic tokens

---

## 1. Color Primitives

### Neutral Scale (Blue-Tinted Grays)

Slightly blue-tinted grays reduce eye strain during long practice sessions (DAW convention).

```css
:root {
  --gray-50:   #EBEBEF;
  --gray-100:  #D4D4DC;
  --gray-200:  #B0B0BC;
  --gray-300:  #8C8C9A;
  --gray-400:  #6E6E7A;
  --gray-500:  #55555F;
  --gray-600:  #44444E;
  --gray-700:  #38383E;
  --gray-800:  #2E2E34;
  --gray-900:  #242428;
  --gray-950:  #1E1E24;
  --gray-1000: #16161A;
}
```

### Brand Colors

```css
:root {
  /* FL-Inspired Orange */
  --orange-50:  #FFF3EB;
  --orange-100: #FFD9B8;
  --orange-200: #FFB87A;
  --orange-300: #FF9A4D;
  --orange-400: #FF8A55;
  --orange-500: #FF6B2B;  /* Primary brand */
  --orange-600: #E55A20;
  --orange-700: #CC4D1A;
  --orange-800: #993A14;
  --orange-900: #66270D;

  /* Green (Play, Success, Active) */
  --green-50:  #E6FFF0;
  --green-100: #B3FFD4;
  --green-200: #66FFAA;
  --green-300: #33DD88;
  --green-400: #00CC66;
  --green-500: #00AA55;
  --green-600: #00994D;
  --green-700: #007A3D;
  --green-800: #005C2E;
  --green-900: #003D1F;

  /* Red (Record, Error, Stop) */
  --red-50:  #FFF0F2;
  --red-100: #FFD4D9;
  --red-200: #FF99A5;
  --red-300: #FF6677;
  --red-400: #FF4455;
  --red-500: #DD3344;
  --red-600: #CC2233;
  --red-700: #AA1A2A;
  --red-800: #881422;
  --red-900: #550D16;

  /* Blue (Info, Links, Mixer) */
  --blue-50:  #EBF4FF;
  --blue-100: #C2DFFF;
  --blue-200: #8CC3FF;
  --blue-300: #5AABFF;
  --blue-400: #4DA6FF;
  --blue-500: #3388DD;
  --blue-600: #2A6EBB;
  --blue-700: #225599;
  --blue-800: #1A3D77;
  --blue-900: #112655;

  /* Yellow/Amber (Warning, Solo, Caution) */
  --yellow-50:  #FFFBEB;
  --yellow-100: #FFF0C2;
  --yellow-200: #FFE08A;
  --yellow-300: #FFD14D;
  --yellow-400: #FFB830;
  --yellow-500: #DD9900;
  --yellow-600: #CC8800;
  --yellow-700: #AA7000;
  --yellow-800: #885800;
  --yellow-900: #664200;
}
```

### Drum Channel Colors

Distinct colors for each drum voice in the step sequencer and pad visualizations:

```css
:root {
  --drum-kick:     #FF6B35;  /* Orange-red */
  --drum-snare:    #4DA6FF;  /* Blue */
  --drum-hihat:    #FFD700;  /* Gold */
  --drum-tom-high: #00CC88;  /* Teal-green */
  --drum-tom-mid:  #FF69B4;  /* Pink */
  --drum-tom-low:  #9370DB;  /* Purple */
  --drum-crash:    #FF4455;  /* Red */
  --drum-ride:     #20B2AA;  /* Sea green */
  --drum-aux:      #888899;  /* Gray */
}
```

### VU Meter Colors

```css
:root {
  --meter-green:  #00CC44;
  --meter-yellow: #CCCC00;
  --meter-orange: #FF8800;
  --meter-red:    #FF2200;
}
```

### Timing Accuracy Colors

```css
:root {
  --accuracy-perfect: #00FF88;  /* Bright green-cyan */
  --accuracy-great:   #00CC44;  /* Green */
  --accuracy-good:    #FFD700;  /* Gold */
  --accuracy-off:     #FF8800;  /* Orange */
  --accuracy-miss:    #FF3333;  /* Red */
}
```

---

## 2. Spacing Scale (8px Base Grid)

```css
:root {
  --space-0:  0px;
  --space-1:  4px;     /* Micro gaps, icon padding */
  --space-2:  8px;     /* Element inner padding, small gaps */
  --space-3:  12px;    /* Compact element spacing */
  --space-4:  16px;    /* Standard element spacing, card padding */
  --space-5:  24px;    /* Section spacing */
  --space-6:  32px;    /* Large section spacing */
  --space-7:  48px;    /* Page section spacing */
  --space-8:  64px;    /* Major layout spacing */
}
```

---

## 3. Typography

### Font Stacks

```css
:root {
  --font-primary: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --font-mono:    'JetBrains Mono', 'Fira Code', 'SF Mono', 'Consolas', monospace;
  --font-display: var(--font-primary);
}
```

### Font Sizes (Modular Scale ~1.25)

```css
:root {
  --text-xs:   0.75rem;   /* 12px — labels, captions */
  --text-sm:   0.875rem;  /* 14px — secondary text, compact UI */
  --text-base: 1rem;      /* 16px — body text */
  --text-lg:   1.125rem;  /* 18px — subheadings */
  --text-xl:   1.25rem;   /* 20px — section headers */
  --text-2xl:  1.5rem;    /* 24px — page titles */
  --text-3xl:  1.875rem;  /* 30px — hero text */
  --text-4xl:  2.25rem;   /* 36px — display text */
}
```

### Font Weights

```css
:root {
  --weight-regular:  400;
  --weight-medium:   500;
  --weight-semibold: 600;
  --weight-bold:     700;
}
```

### Line Heights

```css
:root {
  --leading-tight:   1.2;   /* Headings */
  --leading-normal:  1.5;   /* Body text */
  --leading-relaxed: 1.7;   /* Long-form text, lesson descriptions */
}
```

### Letter Spacing

```css
:root {
  --tracking-tight:  -0.02em;  /* Large headings */
  --tracking-normal:  0;       /* Body */
  --tracking-wide:    0.02em;  /* All-caps labels */
  --tracking-wider:   0.05em;  /* Tiny all-caps labels (channel names) */
}
```

---

## 4. Border Radius Scale

```css
:root {
  --radius-1:    2px;     /* Buttons, inputs — hard-edged pro feel */
  --radius-2:    4px;     /* Cards, panels */
  --radius-3:    6px;     /* Larger cards, modals */
  --radius-4:    8px;     /* Feature cards, hero elements */
  --radius-full: 9999px;  /* Pills, tags, knobs, circular elements */
}
```

---

## 5. Shadow System

```css
:root {
  --shadow-1: 0 1px 2px rgba(0, 0, 0, 0.3);      /* Subtle lift */
  --shadow-2: 0 2px 8px rgba(0, 0, 0, 0.4);       /* Cards, dropdowns */
  --shadow-3: 0 4px 16px rgba(0, 0, 0, 0.5);      /* Modals, popovers */

  /* LED/Glow effects */
  --glow-primary: 0 0 8px rgba(255, 107, 43, 0.3);  /* Orange glow */
  --glow-success: 0 0 8px rgba(0, 204, 102, 0.3);   /* Green glow (play) */
  --glow-error:   0 0 8px rgba(255, 68, 85, 0.3);    /* Red glow (record) */
}
```

---

## 6. Motion / Animation Tokens

```css
:root {
  /* Durations */
  --duration-instant: 50ms;    /* Step toggles, LED flashes */
  --duration-fast:    100ms;   /* Button feedback, knob response */
  --duration-normal:  200ms;   /* Panel transitions, color changes */
  --duration-slow:    300ms;   /* Content reveals, page transitions */
  --duration-slower:  500ms;   /* Complex animations */

  /* Easings */
  --ease-default:  cubic-bezier(0.4, 0, 0.2, 1);        /* Standard */
  --ease-in:       cubic-bezier(0.4, 0, 1, 1);           /* Accelerating */
  --ease-out:      cubic-bezier(0, 0, 0.2, 1);           /* Decelerating */
  --ease-in-out:   cubic-bezier(0.4, 0, 0.2, 1);         /* Symmetric */
  --ease-bounce:   cubic-bezier(0.34, 1.56, 0.64, 1);    /* Playful overshoot */
  --ease-spring:   cubic-bezier(0.175, 0.885, 0.32, 1.275); /* Subtle spring */
}

/* Reduced motion override */
@media (prefers-reduced-motion: reduce) {
  :root {
    --duration-instant: 0ms;
    --duration-fast:    0ms;
    --duration-normal:  0ms;
    --duration-slow:    0ms;
    --duration-slower:  0ms;
  }
}
```

---

## 7. Z-Index Scale

```css
:root {
  --z-base:      0;
  --z-elevated:  10;    /* Cards above base */
  --z-dropdown:  100;   /* Dropdowns, menus */
  --z-sticky:    200;   /* Sticky headers, transport bar */
  --z-overlay:   300;   /* Modal backdrops */
  --z-modal:     400;   /* Modal dialogs */
  --z-popover:   500;   /* Tooltips, popovers */
  --z-toast:     600;   /* Toast notifications */
}
```

---

## 8. Breakpoints

```css
/* These are reference values — used in media queries, not as CSS variables */
/* Small (compact sidebar):   < 1024px */
/* Medium (standard layout):    1024px - 1440px */
/* Large (expanded layout):   > 1440px */
```

---

## 9. Component-Specific Tokens

```css
:root {
  /* Step Sequencer */
  --step-size:       36px;  /* Step button dimensions (44px clickable with padding) */
  --step-gap:        3px;   /* Gap between steps */
  --step-group-gap:  8px;   /* Gap between beat groups (groups of 4) */
  --step-radius:     3px;   /* Slight rounding */

  /* Knobs */
  --knob-size-sm:    28px;  /* Small inline knobs */
  --knob-size-md:    36px;  /* Standard knobs */
  --knob-size-lg:    48px;  /* Featured knobs (main tempo) */
  --knob-arc-width:  3px;   /* Width of value arc stroke */

  /* Faders */
  --fader-width:        6px;
  --fader-thumb-width:  24px;
  --fader-thumb-height: 12px;
  --fader-height-sm:    80px;
  --fader-height-md:    120px;
  --fader-height-lg:    200px;

  /* VU Meters */
  --meter-width:        8px;
  --meter-segment-gap:  1px;
  --meter-segments:     20;

  /* Transport Bar */
  --transport-height:   48px;
  --transport-btn-size: 36px;

  /* Sidebar */
  --sidebar-width:      240px;
  --sidebar-collapsed:  64px;

  /* Cards */
  --card-padding: var(--space-4);
  --card-radius:  var(--radius-3);

  /* LED Indicators */
  --led-size:  8px;
  --led-glow:  4px;
}
```
