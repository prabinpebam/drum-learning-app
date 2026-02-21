/**
 * Accuracy Engine — Evaluates timing of MIDI hits against expected beats.
 */

export type AccuracyRating = 'perfect' | 'great' | 'good' | 'off' | 'miss';

export interface TimingWindows {
  perfect: number;  // ms
  great: number;
  good: number;
  off: number;      // anything beyond this is a miss
}

export const TIMING_PRESETS: Record<string, TimingWindows> = {
  beginner:     { perfect: 40, great: 70, good: 110, off: 160 },
  intermediate: { perfect: 25, great: 50, good: 80,  off: 120 },
  advanced:     { perfect: 15, great: 30, good: 50,  off: 80 },
};

export interface HitResult {
  expectedTime: number;    // ms from start
  actualTime: number;      // ms from start
  offset: number;          // actual - expected (negative = early, positive = late)
  rating: AccuracyRating;
  note: number;            // MIDI note
  velocity: number;
  stepIndex: number;       // which step in the pattern
}

export interface SessionStats {
  totalSteps: number;
  hits: number;
  misses: number;
  perfect: number;
  great: number;
  good: number;
  off: number;
  accuracy: number;        // 0-100%
  combo: number;           // current streak
  maxCombo: number;
  averageOffset: number;   // ms (negative = tendency to play early)
  hitResults: HitResult[];
}

/**
 * Evaluate a hit against the timing windows.
 */
export function evaluateHit(
  offset: number,
  windows: TimingWindows,
): AccuracyRating {
  const absOffset = Math.abs(offset);
  if (absOffset <= windows.perfect) return 'perfect';
  if (absOffset <= windows.great) return 'great';
  if (absOffset <= windows.good) return 'good';
  if (absOffset <= windows.off) return 'off';
  return 'miss';
}

/**
 * Calculate the expected beat times for a pattern at a given BPM.
 */
export function calculateBeatTimes(
  bpm: number,
  subdivision: number,
  activeSteps: number[], // indices of steps that have notes
  startTime: number = 0,
): number[] {
  const msPerBeat = 60000 / bpm;
  const msPerStep = msPerBeat / (subdivision / 4); // e.g. 16th notes = subdivision/4 per beat

  return activeSteps.map((stepIndex) => startTime + stepIndex * msPerStep);
}

/**
 * Find the closest expected beat for a given hit time.
 * Returns [index, expectedTime, offset] or null if no match within window.
 */
export function findClosestBeat(
  hitTime: number,
  expectedTimes: number[],
  maxWindow: number,
  matchedIndices: Set<number>,
): { index: number; expectedTime: number; offset: number } | null {
  let bestIndex = -1;
  let bestOffset = Infinity;

  for (let i = 0; i < expectedTimes.length; i++) {
    if (matchedIndices.has(i)) continue;

    const offset = hitTime - expectedTimes[i];
    const absOffset = Math.abs(offset);

    if (absOffset < Math.abs(bestOffset) && absOffset <= maxWindow) {
      bestIndex = i;
      bestOffset = offset;
    }
  }

  if (bestIndex === -1) return null;

  return {
    index: bestIndex,
    expectedTime: expectedTimes[bestIndex],
    offset: bestOffset,
  };
}

/**
 * Create a fresh session stats object.
 */
export function createSessionStats(): SessionStats {
  return {
    totalSteps: 0,
    hits: 0,
    misses: 0,
    perfect: 0,
    great: 0,
    good: 0,
    off: 0,
    accuracy: 0,
    combo: 0,
    maxCombo: 0,
    averageOffset: 0,
    hitResults: [],
  };
}

/**
 * Update session stats with a new hit result.
 */
export function updateStats(stats: SessionStats, result: HitResult): SessionStats {
  const updated = { ...stats };
  updated.hitResults = [...stats.hitResults, result];
  updated.hits++;

  switch (result.rating) {
    case 'perfect': updated.perfect++; break;
    case 'great':   updated.great++;   break;
    case 'good':    updated.good++;    break;
    case 'off':     updated.off++;     break;
    case 'miss':    updated.misses++; updated.hits--; break;
  }

  // Combo
  if (result.rating !== 'miss') {
    updated.combo++;
    updated.maxCombo = Math.max(updated.maxCombo, updated.combo);
  } else {
    updated.combo = 0;
  }

  // Accuracy
  const totalJudged = updated.hits + updated.misses;
  updated.accuracy = totalJudged > 0 ? (updated.hits / totalJudged) * 100 : 0;

  // Average offset (excluding misses)
  const hitOffsets = updated.hitResults
    .filter((r) => r.rating !== 'miss')
    .map((r) => r.offset);
  updated.averageOffset = hitOffsets.length > 0
    ? hitOffsets.reduce((sum, o) => sum + o, 0) / hitOffsets.length
    : 0;

  return updated;
}
