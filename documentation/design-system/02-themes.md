# Theme Specification

## Overview

The app supports two themes: **Dark** (default, FL Studio-inspired) and **Light**. Themes are applied via a `data-theme` attribute on the root `<html>` element. All theme-dependent values use semantic tokens that swap between themes.

### Theme Switching Rules

- Default: Dark theme
- Respects `prefers-color-scheme` on first launch, with manual override saved in settings
- Theme switching is instant (no page reload) — CSS custom properties swap
- Step sequencer and practice views retain dark styling even in light theme for authenticity

---

## Dark Theme (Default)

```css
:root[data-theme="dark"] {
  /* Backgrounds */
  --bg-base:       var(--gray-1000);  /* #16161A — Deepest background */
  --bg-surface:    var(--gray-950);   /* #1E1E24 — Primary surface */
  --bg-elevated:   var(--gray-800);   /* #2E2E34 — Cards, panels */
  --bg-overlay:    var(--gray-700);   /* #38383E — Dropdowns, popovers */
  --bg-hover:      var(--gray-600);   /* #44444E — Hover states */
  --bg-active:     var(--gray-500);   /* #55555F — Active/pressed states */

  /* Text */
  --text-primary:   var(--gray-50);   /* #EBEBEF — High-emphasis text */
  --text-secondary: var(--gray-200);  /* #B0B0BC — Medium-emphasis */
  --text-tertiary:  var(--gray-400);  /* #6E6E7A — Low-emphasis */
  --text-disabled:  var(--gray-500);  /* #55555F — Disabled text */

  /* Borders */
  --border-default: var(--gray-800);  /* #2E2E34 — Subtle borders */
  --border-strong:  var(--gray-600);  /* #44444E — Prominent borders */
  --border-focus:   var(--orange-500);

  /* Accent (Primary Action) */
  --accent-primary:       var(--orange-500);  /* #FF6B2B */
  --accent-primary-hover: var(--orange-400);  /* #FF8A55 */
  --accent-primary-dim:   var(--orange-700);  /* #CC4D1A */

  /* Semantic Colors */
  --color-success:     var(--green-400);   /* #00CC66 */
  --color-success-dim: var(--green-600);   /* #00994D */
  --color-warning:     var(--yellow-400);  /* #FFB830 */
  --color-warning-dim: var(--yellow-600);  /* #CC8800 */
  --color-error:       var(--red-300);     /* #FF6677 */
  --color-error-dim:   var(--red-600);     /* #CC2233 */
  --color-info:        var(--blue-400);    /* #4DA6FF */
  --color-info-dim:    var(--blue-600);    /* #2A6EBB */

  /* Scrollbar */
  --scrollbar-track: var(--gray-950);
  --scrollbar-thumb: var(--gray-700);
  --scrollbar-thumb-hover: var(--gray-600);

  /* Input Fields */
  --input-bg:      var(--gray-900);
  --input-border:  var(--gray-700);
  --input-focus:   var(--orange-500);
  --input-text:    var(--gray-50);
  --input-placeholder: var(--gray-400);
}
```

---

## Light Theme

```css
:root[data-theme="light"] {
  /* Backgrounds */
  --bg-base:       #F2F2F5;
  --bg-surface:    #FFFFFF;
  --bg-elevated:   #FFFFFF;
  --bg-overlay:    #FFFFFF;
  --bg-hover:      #E8E8ED;
  --bg-active:     #DDDDE2;

  /* Text */
  --text-primary:   #1A1A22;
  --text-secondary: #555566;
  --text-tertiary:  #888899;
  --text-disabled:  #AAAABB;

  /* Borders */
  --border-default: #DDDDE2;
  --border-strong:  #CCCCDD;
  --border-focus:   var(--orange-600);

  /* Accent — slightly darker for contrast on light backgrounds */
  --accent-primary:       var(--orange-600);  /* #E55A20 */
  --accent-primary-hover: var(--orange-500);  /* #FF6B2B */
  --accent-primary-dim:   var(--orange-700);  /* #CC4D1A */

  /* Semantic Colors — darkened for light theme contrast */
  --color-success:     var(--green-500);   /* #00AA55 */
  --color-success-dim: var(--green-600);
  --color-warning:     var(--yellow-500);  /* #DD9900 */
  --color-warning-dim: var(--yellow-600);
  --color-error:       var(--red-500);     /* #DD3344 */
  --color-error-dim:   var(--red-600);
  --color-info:        var(--blue-500);    /* #3388DD */
  --color-info-dim:    var(--blue-600);

  /* Scrollbar */
  --scrollbar-track: #F0F0F4;
  --scrollbar-thumb: #CCCCDD;
  --scrollbar-thumb-hover: #AAAABB;

  /* Input Fields */
  --input-bg:      #FFFFFF;
  --input-border:  #CCCCDD;
  --input-focus:   var(--orange-600);
  --input-text:    #1A1A22;
  --input-placeholder: #888899;

  /* Override: Step sequencer stays dark in light theme */
  --sequencer-bg:  var(--gray-950);  /* #1E1E24 */
  --sequencer-text: var(--gray-50);
}
```

---

## Theme Implementation Notes

### HTML Structure
```html
<html data-theme="dark">
```

### JavaScript Theme Toggle
```javascript
function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  window.electronAPI.saveSettings({ theme });
}

function initTheme() {
  const saved = settings.theme;
  if (saved) {
    setTheme(saved);
  } else if (window.matchMedia('(prefers-color-scheme: light)').matches) {
    setTheme('light');
  } else {
    setTheme('dark');
  }
}
```

### System Preference Listener
```javascript
window.matchMedia('(prefers-color-scheme: dark)')
  .addEventListener('change', (e) => {
    if (!userHasManualOverride) {
      setTheme(e.matches ? 'dark' : 'light');
    }
  });
```

### Step Sequencer in Light Theme
The step sequencer and practice monitor views always use dark-theme colors for visual authenticity, even when the rest of the app is in light theme. These sections use explicit dark variables:

```css
.step-sequencer,
.practice-monitor {
  background: var(--sequencer-bg, var(--bg-surface));
  color: var(--sequencer-text, var(--text-primary));
}
```
