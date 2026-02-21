# Layout & UI Design Specification

## Overview

The app uses a **sidebar + main content** layout pattern — replacing FL Studio's floating MDI windows with a modern single-page app approach that is friendlier for beginners while retaining the DAW aesthetic.

---

## 1. Application Shell

```
+--[Title Bar / Window Controls]------------------------------------------+
|  DrumFlow                                               [_][□][X]       |
+--[Sidebar]--+--[Main Content Area]--------------------------------------+
|              |                                                           |
|  [Logo]      |  [Page Header]                                           |
|              |  ──────────────────────────────────────────────────       |
|  [Nav Items] |                                                           |
|              |  [Page Content]                                           |
|              |                                                           |
|              |                                                           |
|              |                                                           |
|              |                                                           |
|              |                                                           |
|              |                                                           |
|              |                                                           |
|  [Footer]    |                                                           |
|  [MIDI LED]  |  [Transport Bar (when in practice mode)]                 |
|  [Theme]     |  [▶][■][●]  BPM: 120  |  0:00 / 2:00                    |
+--------------+-----------------------------------------------------------+
```

### Dimensions
- **Title bar**: 32px (Electron frameless window with custom controls)
- **Sidebar**: `var(--sidebar-width)` (240px), collapsible to 64px
- **Main content**: Fills remaining width, min-width 720px
- **Transport bar**: `var(--transport-height)` (48px), only visible during practice
- **Total minimum window**: 1024 x 768px
- **Recommended**: 1280 x 800px

### Sidebar Details
- Background: `var(--bg-surface)`
- Logo area: 48px height, centered app icon + name
- Nav section: Scrollable if items exceed height
- Footer area: Fixed at bottom — theme toggle, MIDI status LED
- Collapse trigger: Hamburger icon at top, or drag edge

### Main Content Area
- Background: `var(--bg-base)`
- Page header: 48px height, page title + breadcrumbs + action buttons
- Content padding: `var(--space-5)` (24px) on all sides
- Max content width: 1200px (centered with auto margins on large screens)
- Scrolling: Vertical scroll on content area only (sidebar and transport bar fixed)

---

## 2. Page Layouts

### 2.1 Dashboard / Home

```
+--[Page Header: Dashboard]----------------------------------------+
|                                                                    |
|  +--[Quick Start Card]-----+ +--[Practice Streak]-------------+  |
|  | Welcome back!            | | 🔥 5 day streak               |  |
|  | Continue:                | | This week: ███░░░░ 3/7 days   |  |
|  | Single Stroke Roll       | | Total time: 2h 15m            |  |
|  | [Resume Practice]        | +--------------------------------+  |
|  +---------------------------+                                     |
|                                                                    |
|  +--[Recent Sessions]------------------------------------------+  |
|  | Today     | Single Stroke Roll  | 87% | 15 min | 80 BPM    |  |
|  | Yesterday | Paradiddle          | 72% | 20 min | 60 BPM    |  |
|  | Feb 19    | Free Play           | --  | 10 min | --         |  |
|  +--------------------------------------------------------------+  |
|                                                                    |
|  +--[Suggested Next]---+ +--[MIDI Status]--+                     |
|  | Try: Double Stroke   | | TD-17: Connected |                     |
|  | Recommended BPM: 60  | | [Go to Setup]    |                     |
|  | [Start]              | +------------------+                     |
|  +-----------------------+                                         |
+--------------------------------------------------------------------+
```

### 2.2 Rudiments Browser

```
+--[Page Header: Rudiments]--[Search]--[Filters ▾]------------------+
|                                                                     |
|  [Filter Bar]                                                       |
|  Category: [All] [Rolls] [Diddles] [Flams] [Drags]                 |
|  Difficulty: [All] [Beginner] [Intermediate] [Advanced]             |
|  Status: [All] [New] [In Progress] [Mastered]                       |
|                                                                     |
|  +--[Rudiment Card]---+ +--[Rudiment Card]---+ +--[Card]--------+  |
|  | Single Stroke Roll | | Double Stroke Roll | | Paradiddle      |  |
|  | ● Beginner         | | ● Beginner         | | ● Beginner     |  |
|  | Best: 120 BPM      | | Best: 80 BPM       | | Best: --       |  |
|  | [████████░░]       | | [██████░░░░]       | | [░░░░░░░░░░]  |  |
|  | [Practice]         | | [Practice]         | | [Start]        |  |
|  +--------------------+ +--------------------+ +----------------+  |
|                                                                     |
|  +--[Card]--------+ +--[Card]--------+ +--[Card]--------+         |
|  | ...             | | ...             | | ...             |         |
|  +----------------+ +----------------+ +----------------+         |
+---------------------------------------------------------------------+
```

Card layout: CSS Grid, responsive columns (3 at 1280px, 2 at 1024px, 1 below)

### 2.3 Rudiment Practice View

```
+--[Page Header: Single Stroke Roll]--[← Back to Rudiments]----------+
|                                                                      |
|  +--[Pattern Info]----------------------------------------------+   |
|  | Category: Roll Rudiment  |  Difficulty: Beginner              |   |
|  | Sticking: R L R L R L R L R L R L R L R L                    |   |
|  | Description: Alternating single strokes between hands...      |   |
|  +---------------------------------------------------------------+   |
|                                                                      |
|  +--[Step Sequencer]--------------------------------------------+   |
|  |         1   2   3   4     5   6   7   8                      |   |
|  | Snare: [■] [■] [■] [■]  [■] [■] [■] [■]                    |   |
|  |                                                               |   |
|  | Sticking: R   L   R   L    R   L   R   L                     |   |
|  | Hand:    [R] [L] [R] [L]  [R] [L] [R] [L]                    |   |
|  +---------------------------------------------------------------+   |
|                                                                      |
|  +--[Practice Controls]--------+  +--[Live Stats]---------------+   |
|  | BPM: [●──────80──────●]     |  | Accuracy: 87%              |   |
|  |      [Tap Tempo]            |  | Combo: 12                   |   |
|  | Duration: [2m] [5m] [10m]   |  | Hits: 64 / 72              |   |
|  | [✓ Metronome] [✓ Count-in]  |  | Tendency: Slightly early    |   |
|  | [✓ Loop]                    |  +------------------------------+   |
|  +------------------------------+                                    |
|                                                                      |
|  +--[Accuracy Timeline]----------------------------------------+    |
|  | ●  ●  ●  ○  ●  ●  ●  ●  ○  ●  ●  ●  ●  ●  ○  ●          |    |
|  | green=hit  red=miss  gold=early/late                         |    |
|  +--------------------------------------------------------------+    |
|                                                                      |
+----------------------------------------------------------------------+
+--[Transport Bar]----------------------------------------------------+
| [■ Stop]  [▶ Start Practice]  [● Record]  |  BPM: 80  |  0:00     |
+----------------------------------------------------------------------+
```

### 2.4 Song Practice View

```
+--[Page Header: Song Practice]--[← Back to Songs]-------------------+
|                                                                      |
|  +--[Video Player]-------------------+  +--[Practice Panel]------+  |
|  | ┌─────────────────────────────┐   |  | [MIDI Monitor]         |  |
|  | │                             │   |  | Last: Snare (vel: 87)  |  |
|  | │     YouTube iFrame          │   |  | HiHat: Closed          |  |
|  | │     (16:9 aspect ratio)     │   |  |                        |  |
|  | │                             │   |  | [Drum Kit Visual]      |  |
|  | └─────────────────────────────┘   |  | Pads light up on hit   |  |
|  |                                    |  |                        |  |
|  | Song Title - Artist               |  | [Practice Controls]    |  |
|  | Tags: Rock, Intermediate          |  | BPM: 120               |  |
|  +------------------------------------+  | [Metronome] [Loop]    |  |
|                                          +------------------------+  |
|                                                                      |
|  +--[Accuracy Timeline]--------------------------------------------+|
|  | ●  ●  ●  ○  ●  ●  ●  ●  ○  ●  ●  ●  ●  ●  ○  ●              ||
|  +------------------------------------------------------------------+|
+----------------------------------------------------------------------+
```

Desktop: Side-by-side layout (video left 60%, practice panel right 40%)

### 2.5 Lesson Planner (Chat)

```
+--[Page Header: Lesson Planner]--[New Chat]--[History ▾]-------------+
|                                                                      |
|  +--[Chat Area (max-width: 720px, centered)]---------------------+  |
|  |                                                                |  |
|  |  [Suggested Prompts] (shown when chat is empty)               |  |
|  |  "Create a weekly plan for beginners"                         |  |
|  |  "I want to improve my double stroke speed"                   |  |
|  |  "Suggest drumless songs for practice"                        |  |
|  |                                                                |  |
|  |  ┌─[AI]──────────────────────────────────────────────┐        |  |
|  |  │ Here's your personalized weekly practice plan:     │        |  |
|  |  │                                                    │        |  |
|  |  │ **Monday - Warm-up & Rudiments**                   │        |  |
|  |  │ 1. Single Stroke Roll: 5 min at 80 BPM            │        |  |
|  |  │ 2. Double Stroke Roll: 5 min at 60 BPM            │        |  |
|  |  │ ...                                                │        |  |
|  |  └────────────────────────────────────────────────────┘        |  |
|  |                                                                |  |
|  |  ┌─[You]─────────────────────────────────┐                    |  |
|  |  │ Can we add paradiddles to this plan?   │                    |  |
|  |  └────────────────────────────────────────┘                    |  |
|  |                                                                |  |
|  |  [AI typing...]                                                |  |
|  |                                                                |  |
|  +----------------------------------------------------------------+  |
|                                                                      |
|  +--[Input Bar]--------------------------------------------------+  |
|  | [Message input                              ] [Send ▶]        |  |
|  +----------------------------------------------------------------+  |
+----------------------------------------------------------------------+
```

### 2.6 Video Library

```
+--[Page Header: Videos]--[Search]-------------------------------------+
|                                                                       |
|  [Tabs: My Playlist | Discover | Recently Watched]                    |
|                                                                       |
|  +--[Video Card]-------+ +--[Video Card]-------+ +--[Video Card]--+ |
|  | ┌──────────────┐    | | ┌──────────────┐    | | ┌────────────┐ | |
|  | │  Thumbnail   │    | | │  Thumbnail   │    | | │ Thumbnail  │ | |
|  | │  ▶ 4:32      │    | | │  ▶ 3:15      │    | | │ ▶ 5:48     │ | |
|  | └──────────────┘    | | └──────────────┘    | | └────────────┘ | |
|  | Song Title          | | Song Title          | | Song Title     | |
|  | Channel Name        | | Channel Name        | | Channel Name   | |
|  | [Rock] [No Drums]   | | [Jazz] [Tutorial]   | | [Pop] [Cover]  | |
|  | [Practice ▶] [⋮]   | | [Practice ▶] [⋮]   | | [Watch ▶] [⋮] | |
|  +----------------------+ +----------------------+ +----------------+ |
|                                                                       |
|  [+ Add Video by URL]                                                 |
+-----------------------------------------------------------------------+
```

### 2.7 Progress Dashboard

```
+--[Page Header: Progress]---------------------------------------------+
|                                                                       |
|  +--[Overview Cards Row]---------------------------------------------+|
|  | [Practice Streak]  [Total Time]  [Rudiments]  [Best Accuracy]     ||
|  | 🔥 5 days          12h 34m       8 / 40       94% (Single Stroke) ||
|  +-------------------------------------------------------------------+|
|                                                                       |
|  +--[Practice Heat Map]---------------------------------------------+|
|  | Jan  Feb  Mar  ...                                                ||
|  | Mon [░][█][░][█][█][░][█][█][░]...                               ||
|  | Tue [█][░][█][░][░][█][░][░][█]...                               ||
|  | ...                                                               ||
|  +-------------------------------------------------------------------+|
|                                                                       |
|  +--[Rudiment Progress]------------+ +--[Tempo Timeline]----------+ |
|  | Single Stroke: 120 BPM ████████ | | Line chart:                 | |
|  | Double Stroke: 80 BPM  ██████   | | BPM over time per rudiment  | |
|  | Paradiddle:    75 BPM  █████    | |                             | |
|  | Flam:          60 BPM  ████     | | [Filter: rudiment dropdown] | |
|  | ...                             | +-----------------------------+ |
|  +----------------------------------+                                 |
|                                                                       |
|  +--[Recent Sessions]-----------------------------------------------+|
|  | Date       | Exercise           | Accuracy | Duration | BPM       ||
|  | Today      | Single Stroke Roll | 87%      | 15 min   | 80        ||
|  | Yesterday  | Paradiddle         | 72%      | 20 min   | 60        ||
|  | Feb 19     | Free Play          | --       | 10 min   | --        ||
|  +-------------------------------------------------------------------+|
+-----------------------------------------------------------------------+
```

### 2.8 MIDI Setup

(See Flow 7 in user-flows.md — same layout as described there)

### 2.9 Settings

Standard vertical form layout with grouped sections (see Flow 8 in user-flows.md).

---

## 3. Responsive Behavior

| Breakpoint | Sidebar | Content Columns | Video Layout |
|------------|---------|-----------------|--------------|
| < 1024px | Collapsed (64px, icons only) | 1-2 columns | Stacked (video above, panel below) |
| 1024-1440px | Full (240px) | 2-3 columns | Side-by-side (60/40) |
| > 1440px | Full (240px) | 3-4 columns | Side-by-side (60/40) |

### Sidebar Collapse Behavior
- Below 1024px: Auto-collapse to icon-only mode
- User can manually toggle at any width
- Collapsed: Show icons with tooltips on hover
- Transition: `width var(--duration-slow) var(--ease-default)`

---

## 4. Global UI Patterns

### Page Transitions
- Outgoing: Fade out + slight left shift
- Incoming: Fade in + slight right shift
- Duration: `var(--duration-slow)` (300ms)

### Modal Dialogs
- Backdrop: `rgba(0, 0, 0, 0.6)`, fade in `var(--duration-normal)`
- Modal card: Centered, max-width 480px, `var(--bg-elevated)`
- Enter: Scale 0.95 → 1.0 + fade in — `var(--duration-slow)`
- Exit: Scale 1.0 → 0.95 + fade out — `var(--duration-normal)`
- Close: X button top-right, Escape key, backdrop click

### Toast Notifications
- Position: Bottom-right, 24px from edges
- Stack up to 3, newest at bottom
- Auto-dismiss: 5s (configurable per toast)
- Enter: Slide in from right — `var(--duration-slow)`
- Exit: Fade out + slide right — `var(--duration-normal)`
- Types: Success (green left border), Error (red), Warning (yellow), Info (blue)

### Empty States
- Centered in content area
- SVG illustration (see `design-system/05-iconography-and-illustrations.md`)
- Short heading explaining the state
- Action button (primary CTA)
- Muted, non-alarming — encourage action without pressure

### Loading States
- Skeleton screens for card layouts
- Spinner for inline operations (API calls)
- Progress bar for long operations (data import/export)
- All use `var(--bg-elevated)` → `var(--bg-overlay)` shimmer gradient

### Scrollbars
- Custom styled: thin (8px), rounded thumb
- Track: `var(--scrollbar-track)`
- Thumb: `var(--scrollbar-thumb)`
- Hover: `var(--scrollbar-thumb-hover)`
- Only visible on hover/scroll (auto-hide on idle)

### Focus Management
- Visible focus ring: 2px offset outline, `var(--border-focus)` color
- Tab order follows visual order
- Trap focus in modals
- Return focus to trigger element when modal closes

### Keyboard Shortcuts
- Space: Start/stop practice (when in practice view)
- Escape: Close modal / stop practice
- Ctrl+,: Open settings
- Numbers 1-9: Quick navigate to sidebar items
- +/-: Adjust BPM by 5
- Shift+Click on step: Adjust velocity

---

## 5. Performance Budgets

| Metric | Budget | Measurement |
|--------|--------|-------------|
| App startup to interactive | < 3 seconds | Time from launch to first paint with interactive sidebar |
| MIDI note to visual feedback | < 16ms | One frame at 60fps |
| Page navigation transition | < 300ms | From click to new page fully rendered |
| Step sequencer render per frame | < 8ms | For smooth 60fps during playback at any BPM |
| LLM first token display | < 2 seconds | From send to first streaming token visible |
| YouTube embed load | < 5 seconds | From page navigation to iframe interactive |
| Settings save to confirmation | < 100ms | electron-store write + toast display |
| Theme switch | < 50ms | CSS variable swap, no flicker |
| Rudiment browser filter/search | < 100ms | Client-side filtering of 40+ items |
