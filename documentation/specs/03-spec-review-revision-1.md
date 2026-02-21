# Specification Review & Revision 1

## Scope

Critical review of all specifications created so far, identifying gaps, risks, dependencies, and recommending improvements.

---

## 1. Gaps Identified

### G1: No Data Model Specification
**Issue:** No formal data model for practice sessions, rudiment definitions, user settings, MIDI maps, or video playlists.
**Impact:** Implementation will require ad-hoc decisions, risking inconsistency.
**Recommendation:** Add a data models spec defining schemas for all persisted data (JSON/SQLite structures).

### G2: No Error Handling & Edge Cases Spec
**Issue:** User flows assume happy paths. Missing: What happens when LLM API fails? What if YouTube iframe refuses to load? What if MIDI device disconnects mid-practice?
**Impact:** Poor user experience when things go wrong.
**Recommendation:** Add error states to each user flow. Define fallback behaviors and user-facing error messages.

### G3: No Accessibility (a11y) Spec
**Issue:** Design system mentions WCAG contrast but no formal a11y requirements (ARIA labels, keyboard navigation paths, screen reader flow).
**Impact:** App may be unusable for users with disabilities.
**Recommendation:** Add ARIA roles and labels to component spec. Define keyboard nav order per page. Test with screen readers.

### G4: No Offline Behavior Definition
**Issue:** App features depend on external services (Azure OpenAI, YouTube API, YouTube embeds). No spec for what works offline.
**Impact:** Users in poor connectivity will see broken states.
**Recommendation:** Define offline-capable features (rudiment practice, MIDI, progress, saved videos metadata). Show clear offline indicators for unavailable features.

### G5: No Performance Budgets
**Issue:** Research mentions "60fps, sub-10ms MIDI latency" but no formal performance requirements.
**Impact:** Performance may degrade without targets.
**Recommendation:** Define budgets: app startup < 3s, MIDI-to-visual < 16ms, page transition < 300ms, step sequencer render < 8ms per frame.

### G6: Free Play Recording Playback Underspecified
**Issue:** Flow 9 mentions recording MIDI events and replaying on step sequencer, but no spec for how recorded data maps to a visual pattern, how long recordings can be, or storage format.
**Recommendation:** Define MIDI recording format (timestamped events), max recording length, playback visualization as scrolling timeline.

### G7: No Rudiment Data Format
**Issue:** Research has the full 40 PAS rudiments, but no spec for how rudiment data is structured in the app (JSON schema for each rudiment including pattern, sticking, difficulty, category, audio/visual assets).
**Recommendation:** Define rudiment JSON schema in data models spec.

---

## 2. Risks Identified

### R1: YouTube API Quota Exhaustion
**Risk:** YouTube Data API v3 has 10,000 quota units/day (free). `search.list` costs 100 units per call. Heavy use could exhaust quota in 100 searches/day.
**Mitigation:** Aggressive caching of search results (24h TTL). Pre-curate popular video lists shipped with the app. Show quota usage indicator in settings. Allow user to bring their own API key.

### R2: Azure OpenAI Cost Accumulation
**Risk:** LLM API calls cost money. Frequent lesson planning conversations could accumulate costs for the user.
**Mitigation:** Show estimated cost per conversation. Allow setting a cost cap. Cache common lesson plan templates locally. Show token count.

### R3: MIDI Timing Accuracy on Windows
**Risk:** Windows USB-MIDI can have higher latency variance than macOS due to driver differences. `DOMHighResTimeStamp` accuracy depends on Chromium's scheduler.
**Mitigation:** Latency calibration feature (already spec'd). Consider `performance.now()` cross-referencing. Test with actual TD-17 hardware early.

### R4: Electron Bundle Size
**Risk:** Electron apps are inherently large (100MB+ base). Adding heavy dependencies (better-sqlite3, fonts, etc.) increases this.
**Mitigation:** Use `electron-vite` tree-shaking. Lazy-load heavy features. Monitor bundle size in CI.

### R5: Step Sequencer Performance at High BPM
**Risk:** At 200+ BPM with 16th notes, the step cursor must update every 75ms. DOM updates at this rate could drop frames.
**Mitigation:** Use `requestAnimationFrame` for cursor animation. Consider Canvas rendering for the sequencer at high tempos. Profile early.

### R6: YouTube Embed CSP Conflicts
**Risk:** YouTube iframe may load additional scripts/resources not covered by initial CSP. Updates to YouTube's embed code could break the app.
**Mitigation:** Monitor CSP violations in development. Use `https://www.youtube-nocookie.com` embed URL. Test YouTube embed on each Electron update.

---

## 3. Dependencies Identified

### D1: External Service Dependencies
| Feature | Dependency | Required? |
|---------|-----------|-----------|
| Lesson Planning | Azure OpenAI API | Optional (feature disabled without it) |
| Video Search | YouTube Data API v3 | Optional (manual URL entry works without it) |
| Video Playback | YouTube IFrame API | Required for video feature |
| MIDI Input | Web MIDI API + hardware | Required for MIDI practice |
| Audio Analysis | Microphone access | Optional secondary input |

### D2: npm Package Dependencies (Critical Path)
| Package | Purpose | Risk |
|---------|---------|------|
| `electron` | App framework | Low (stable, LTS releases) |
| `electron-vite` | Build tooling | Medium (newer, active development) |
| `webmidi` | MIDI access | Low (mature, pure JS) |
| `openai` | Azure OpenAI client | Low (official SDK) |
| `electron-store` | Settings persistence | Low (mature, widely used) |
| `@fortawesome/fontawesome-free` | Icons | Low (stable) |
| `vitest` | Unit testing | Low (stable) |
| `@playwright/test` | E2e testing | Low (stable, Electron support) |

### D3: Build-Order Dependencies
1. Design tokens CSS must be created before any component
2. Electron main process + preload must work before renderer features
3. IPC channel types must be defined before main/renderer implementation
4. MIDI setup must work before practice features
5. Settings page must work before LLM/YouTube features (API keys required)

---

## 4. Recommendations

### REC-1: Add Data Models Spec
Create `documentation/specs/04-data-models.md` with JSON schemas for:
- Rudiment definition
- Practice session record
- User settings
- MIDI pad mapping
- Video playlist entry
- LLM conversation history

### REC-2: Add Error States to User Flows
Update `01-user-flows.md` with error branches:
- API call failures → Retry + offline fallback messaging
- MIDI disconnection during practice → Pause practice, show reconnect prompt
- YouTube embed failure → Show error card with fallback (open in browser link)
- Settings save failure → Show toast notification

### REC-3: Add ARIA Labels to Component Spec
Update `design-system/03-components.md` with:
- `role` attributes for custom controls (knobs = `role="slider"`, steps = `role="checkbox"`)
- `aria-label` and `aria-valuemin/max/now` for knobs and meters
- Live region for accuracy feedback (`aria-live="polite"`)
- Skip navigation link

### REC-4: Define Offline Feature Matrix
| Feature | Online | Offline |
|---------|--------|---------|
| Rudiment Practice | Full | Full |
| MIDI Setup | Full | Full |
| Free Play | Full | Full |
| Progress Tracking | Full | Full |
| Song Practice (saved) | Full (video) | Metadata only, no video |
| Video Search | Full | Unavailable |
| Lesson Planning | Full | Unavailable |
| Settings | Full | Full (except API test) |

### REC-5: Set Performance Budgets
| Metric | Budget |
|--------|--------|
| App startup (to interactive) | < 3 seconds |
| MIDI note to visual feedback | < 16ms (one frame) |
| Page navigation transition | < 300ms |
| Step sequencer render (per frame) | < 8ms |
| LLM first token display | < 2 seconds |
| YouTube embed load | < 5 seconds |
| Settings save | < 100ms |

### REC-6: Define Rudiment JSON Schema
```json
{
  "id": "single-stroke-roll",
  "name": "Single Stroke Roll",
  "pasNumber": 1,
  "category": "roll",
  "difficulty": "beginner",
  "description": "Alternating single strokes...",
  "sticking": ["R", "L", "R", "L", "R", "L", "R", "L"],
  "pattern": {
    "timeSignature": [4, 4],
    "subdivision": 16,
    "steps": [
      { "step": 0, "pad": "snare", "hand": "R" },
      { "step": 1, "pad": "snare", "hand": "L" }
    ]
  },
  "tempoRange": { "min": 40, "max": 200 },
  "startingTempo": 60,
  "tips": ["Keep strokes even...", "Use a mirror to check form..."],
  "relatedRudiments": ["double-stroke-roll", "paradiddle"],
  "videoReferences": []
}
```

### REC-7: Add Security Section to Specs
- API keys stored via `electron-store` with optional encryption
- Never transmit API keys to any server except the configured endpoints
- CSP strictly defined and tested
- No `eval()` or dynamic script injection
- Input sanitization on YouTube URLs and search queries

### REC-8: Improve Step Sequencer for Variable Time Signatures
Current spec assumes 4/4 with 16 steps. Many rudiments use different subdivisions (triplets, 6/8 time).
**Recommendation:** Support configurable step count and subdivision:
- 12 steps for triplet-based patterns (12/8, triplets in 4/4)
- 24 steps for shuffle patterns
- Display adapts grid grouping accordingly

---

## 5. Summary

| Category | Count | Priority |
|----------|-------|----------|
| Gaps | 7 | G1, G2, G7 are high priority |
| Risks | 6 | R1, R3, R5 are high priority |
| Dependencies | 3 groups | D3 (build order) is critical |
| Recommendations | 8 | REC-1, REC-2, REC-5 are high priority |

**Next step:** Apply these recommendations to update the existing spec documents, then create the implementation plan.
