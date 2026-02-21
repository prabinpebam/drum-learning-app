/**
 * Practice Engine — Orchestrates a practice session: count-in, metronome,
 * accuracy evaluation, and session data recording.
 */

import { metronome } from './metronome';
import {
  evaluateHit,
  calculateBeatTimes,
  findClosestBeat,
  createSessionStats,
  updateStats,
  TIMING_PRESETS,
  type SessionStats,
  type HitResult,
  type TimingWindows,
} from './accuracy';
import type { PracticeSession } from '../types/practice';

export enum PracticeState {
  Idle = 'idle',
  CountIn = 'count-in',
  Playing = 'playing',
  Finished = 'finished',
}

export interface PracticeEngineConfig {
  rudimentId: string;
  rudimentName: string;
  bpm: number;
  subdivision: number;
  beatsPerBar: number;
  activeStepIndices: number[];
  timingPreset: string;
  countInBars: number;
}

type StateChangeListener = (state: PracticeState) => void;
type BeatListener = (beatIndex: number, isDownbeat: boolean) => void;
type StepListener = (stepIndex: number) => void;
type HitListener = (result: HitResult) => void;
type CountInListener = (beatsRemaining: number) => void;

export class PracticeEngine {
  private state: PracticeState = PracticeState.Idle;
  private config: PracticeEngineConfig | null = null;
  private stats: SessionStats = createSessionStats();
  private sessionId: string | null = null;
  private startTime: number = 0;

  // Timing
  private expectedTimes: number[] = [];
  private matchedIndices: Set<number> = new Set();
  private timingWindows: TimingWindows = TIMING_PRESETS.beginner;
  private currentStepIndex = 0;

  // Count-in
  private countInBeatsRemaining = 0;

  // Listeners
  private stateListeners: StateChangeListener[] = [];
  private beatListeners: BeatListener[] = [];
  private stepListeners: StepListener[] = [];
  private hitListeners: HitListener[] = [];
  private countInListeners: CountInListener[] = [];

  getState(): PracticeState {
    return this.state;
  }

  getConfig(): PracticeEngineConfig | null {
    return this.config ? { ...this.config } : null;
  }

  getStats(): SessionStats {
    return { ...this.stats };
  }

  getSessionId(): string | null {
    return this.sessionId;
  }

  getCountInBeats(): number {
    if (!this.config) return 0;
    return this.config.countInBars * this.config.beatsPerBar;
  }

  configure(config: PracticeEngineConfig): void {
    this.config = { ...config };
    this.timingWindows = TIMING_PRESETS[config.timingPreset] || TIMING_PRESETS.beginner;
  }

  start(): void {
    if (!this.config) return;

    this.stats = createSessionStats();
    this.matchedIndices = new Set();
    this.currentStepIndex = 0;
    this.sessionId = `session-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    this.startTime = Date.now();

    // Calculate expected beat times
    this.expectedTimes = calculateBeatTimes(
      this.config.bpm,
      this.config.subdivision,
      this.config.activeStepIndices,
    );
    this.stats.totalSteps = this.config.activeStepIndices.length;

    if (this.config.countInBars > 0) {
      this.setState(PracticeState.CountIn);
      this.countInBeatsRemaining = this.getCountInBeats();
    } else {
      this.setState(PracticeState.Playing);
    }

    // Start metronome
    metronome.setBpm(this.config.bpm);
    metronome.setBeatsPerBar(this.config.beatsPerBar);
    metronome.start();
  }

  stop(): PracticeSession | null {
    if (!this.config || this.state === PracticeState.Idle) {
      this.setState(PracticeState.Idle);
      return null;
    }

    metronome.stop();

    const session: PracticeSession = {
      id: this.sessionId || `session-${Date.now()}`,
      rudimentId: this.config.rudimentId,
      rudimentName: this.config.rudimentName,
      date: new Date(this.startTime).toISOString(),
      durationMs: Date.now() - this.startTime,
      bpm: this.config.bpm,
      accuracy: this.stats.accuracy,
      perfect: this.stats.perfect,
      great: this.stats.great,
      good: this.stats.good,
      off: this.stats.off,
      misses: this.stats.misses,
      totalSteps: this.stats.totalSteps,
      maxCombo: this.stats.maxCombo,
      averageOffset: this.stats.averageOffset,
    };

    this.setState(PracticeState.Idle);
    return session;
  }

  setBpm(bpm: number): void {
    if (!this.config) return;
    this.config.bpm = Math.max(20, Math.min(300, bpm));
    metronome.setBpm(this.config.bpm);

    // Recalculate expected times
    this.expectedTimes = calculateBeatTimes(
      this.config.bpm,
      this.config.subdivision,
      this.config.activeStepIndices,
    );
  }

  /**
   * Handle a metronome beat (called from metronome callback).
   */
  handleBeat(beatIndex: number, isDownbeat: boolean): void {
    if (this.state === PracticeState.CountIn) {
      this.countInBeatsRemaining--;
      this.countInListeners.forEach((fn) => fn(this.countInBeatsRemaining));

      if (this.countInBeatsRemaining <= 0) {
        this.setState(PracticeState.Playing);
        this.startTime = Date.now();
      }
    }

    this.beatListeners.forEach((fn) => fn(beatIndex, isDownbeat));
  }

  /**
   * Handle a step advance (for cursor tracking).
   */
  handleStep(stepIndex: number): void {
    this.currentStepIndex = stepIndex;
    this.stepListeners.forEach((fn) => fn(stepIndex));
  }

  /**
   * Process a MIDI hit during practice.
   */
  processHit(hitTimeMs: number, note: number, velocity: number): HitResult | null {
    if (this.state !== PracticeState.Playing || !this.config) return null;

    const relativeTime = hitTimeMs - this.startTime;
    const maxWindow = this.timingWindows.off;

    const match = findClosestBeat(relativeTime, this.expectedTimes, maxWindow, this.matchedIndices);

    if (!match) {
      // Extra hit — no matching expected beat
      const result: HitResult = {
        expectedTime: 0,
        actualTime: relativeTime,
        offset: 0,
        rating: 'miss',
        note,
        velocity,
        stepIndex: -1,
      };
      this.stats = updateStats(this.stats, result);
      this.hitListeners.forEach((fn) => fn(result));
      return result;
    }

    this.matchedIndices.add(match.index);

    const rating = evaluateHit(match.offset, this.timingWindows);
    const result: HitResult = {
      expectedTime: match.expectedTime,
      actualTime: relativeTime,
      offset: match.offset,
      rating,
      note,
      velocity,
      stepIndex: this.config.activeStepIndices[match.index],
    };

    this.stats = updateStats(this.stats, result);
    this.hitListeners.forEach((fn) => fn(result));
    return result;
  }

  // --- Event subscriptions ---

  onStateChange(listener: StateChangeListener): () => void {
    this.stateListeners.push(listener);
    return () => {
      this.stateListeners = this.stateListeners.filter((fn) => fn !== listener);
    };
  }

  onBeat(listener: BeatListener): () => void {
    this.beatListeners.push(listener);
    return () => {
      this.beatListeners = this.beatListeners.filter((fn) => fn !== listener);
    };
  }

  onStep(listener: StepListener): () => void {
    this.stepListeners.push(listener);
    return () => {
      this.stepListeners = this.stepListeners.filter((fn) => fn !== listener);
    };
  }

  onHit(listener: HitListener): () => void {
    this.hitListeners.push(listener);
    return () => {
      this.hitListeners = this.hitListeners.filter((fn) => fn !== listener);
    };
  }

  onCountIn(listener: CountInListener): () => void {
    this.countInListeners.push(listener);
    return () => {
      this.countInListeners = this.countInListeners.filter((fn) => fn !== listener);
    };
  }

  private setState(state: PracticeState): void {
    this.state = state;
    this.stateListeners.forEach((fn) => fn(state));
  }
}
