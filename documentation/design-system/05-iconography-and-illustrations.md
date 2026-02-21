# Iconography & Illustrations

## Icons

### Icon Library
**FontAwesome** (as specified in requirements). Use the Free tier; Pro if icons are insufficient.

### Icon Sizing
| Context | Size | Usage |
|---------|------|-------|
| Sidebar nav | 20px | Navigation items |
| Transport controls | 18px | Play, stop, record |
| Inline actions | 16px | Buttons, controls |
| Cards / metadata | 14px | Tags, labels |
| LED / status | 8px | Status indicators (custom, not FA) |

### Icon Color Rules
- Default state: `var(--text-secondary)`
- Hover: `var(--text-primary)`
- Active/selected: `var(--accent-primary)` or semantic color
- Disabled: `var(--text-disabled)`
- Always inherit color from parent for consistency

### Key Icons (FontAwesome Mapping)

| Feature | Icon | FA Class |
|---------|------|----------|
| Lessons | graduation-cap | `fa-graduation-cap` |
| Practice | drum | `fa-drum` |
| Rudiments | list-check | `fa-list-check` |
| Songs | music | `fa-music` |
| Free Play | play-circle | `fa-circle-play` |
| Videos | video | `fa-video` |
| Progress | chart-line | `fa-chart-line` |
| MIDI Setup | plug | `fa-plug` |
| Settings | gear | `fa-gear` |
| Play | play | `fa-play` |
| Stop | stop | `fa-stop` |
| Record | circle | `fa-circle` |
| Pause | pause | `fa-pause` |
| Metronome | clock | `fa-clock` |
| Loop | repeat | `fa-repeat` |
| Volume | volume-high | `fa-volume-high` |
| Mute | volume-xmark | `fa-volume-xmark` |
| Theme toggle (dark) | moon | `fa-moon` |
| Theme toggle (light) | sun | `fa-sun` |
| Chat/AI | robot | `fa-robot` |
| Send message | paper-plane | `fa-paper-plane` |
| YouTube | youtube | `fa-brands fa-youtube` |
| Search | magnifying-glass | `fa-magnifying-glass` |
| Add to playlist | plus | `fa-plus` |
| Delete | trash | `fa-trash` |
| Edit | pen | `fa-pen` |
| Save | floppy-disk | `fa-floppy-disk` |
| Close | xmark | `fa-xmark` |
| Expand | chevron-down | `fa-chevron-down` |
| Collapse | chevron-up | `fa-chevron-up` |
| Link | link | `fa-link` |
| Star (perfect hit) | star | `fa-star` |

---

## SVG Illustrations

### Usage Guidelines
- Use SVG illustrations for empty states, onboarding, and feature introductions
- Style: Flat/geometric, matching the DAW-inspired aesthetic
- Colors: Use design token colors (accent orange, drum channel colors)
- Animations: Subtle CSS animations where appropriate (drumstick motion, waveform pulse)

### Required Illustrations

| Context | Description | Animation |
|---------|-------------|-----------|
| Welcome/onboarding | Drum kit silhouette with FL-style grid overlay | Gentle fade-in of grid elements |
| No MIDI connected | Disconnected cable/plug illustration | Subtle pulse on plug icon |
| Empty practice history | Drum pad grid with "Start practicing" prompt | None |
| Empty video playlist | Play button with musical notes | None |
| Lesson complete | Drumstick with checkmark | Brief confetti-like particle burst |
| Achievement unlocked | Star/badge with drum element | Scale-up + glow |
| Loading state | Simplified drum kit outline | Pulsing opacity |

### Illustration Style Rules
- Maximum 4 colors per illustration (drawn from design tokens)
- Consistent 2px stroke width for outlines
- Rounded line caps and joins
- Geometric/simplified shapes — not photorealistic
- All illustrations must be viewBox-based SVGs (scalable, no fixed pixel dimensions)
- Accessible: Include `<title>` and `role="img"` for screen readers

### SVG Animation Patterns
```css
/* Gentle float */
@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-4px); }
}

/* Pulse glow */
@keyframes glow-pulse {
  0%, 100% { filter: drop-shadow(0 0 4px var(--accent-primary)); opacity: 0.8; }
  50% { filter: drop-shadow(0 0 8px var(--accent-primary)); opacity: 1; }
}

/* Waveform pulse */
@keyframes wave-pulse {
  0% { transform: scaleY(0.8); }
  50% { transform: scaleY(1.2); }
  100% { transform: scaleY(0.8); }
}
```
