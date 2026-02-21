/**
 * Metronome — Web Audio API based metronome with visual beat callback.
 */

export interface MetronomeOptions {
  bpm: number;
  beatsPerBar: number;
  onBeat?: (beatIndex: number, isDownbeat: boolean) => void;
}

class Metronome {
  private audioCtx: AudioContext | null = null;
  private bpm = 120;
  private beatsPerBar = 4;
  private isPlaying = false;
  private timerId: number | null = null;
  private nextBeatTime = 0;
  private currentBeat = 0;
  private scheduleAheadTime = 0.1; // seconds to look ahead
  private schedulerInterval = 25;  // ms between scheduler calls
  private onBeat: ((beatIndex: number, isDownbeat: boolean) => void) | null = null;

  setBpm(bpm: number): void {
    this.bpm = Math.max(20, Math.min(300, bpm));
  }

  getBpm(): number {
    return this.bpm;
  }

  setBeatsPerBar(beats: number): void {
    this.beatsPerBar = beats;
  }

  setOnBeat(callback: (beatIndex: number, isDownbeat: boolean) => void): void {
    this.onBeat = callback;
  }

  start(options?: Partial<MetronomeOptions>): void {
    if (options?.bpm) this.bpm = options.bpm;
    if (options?.beatsPerBar) this.beatsPerBar = options.beatsPerBar;
    if (options?.onBeat) this.onBeat = options.onBeat;

    if (!this.audioCtx) {
      this.audioCtx = new AudioContext();
    }

    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }

    this.isPlaying = true;
    this.currentBeat = 0;
    this.nextBeatTime = this.audioCtx.currentTime + 0.05; // small initial delay

    this.scheduler();
  }

  stop(): void {
    this.isPlaying = false;
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    this.currentBeat = 0;
  }

  getIsPlaying(): boolean {
    return this.isPlaying;
  }

  getAudioContext(): AudioContext | null {
    return this.audioCtx;
  }

  /**
   * Get the current audio time in seconds.
   */
  getCurrentTime(): number {
    return this.audioCtx?.currentTime ?? 0;
  }

  private scheduler(): void {
    if (!this.isPlaying || !this.audioCtx) return;

    while (this.nextBeatTime < this.audioCtx.currentTime + this.scheduleAheadTime) {
      this.scheduleClick(this.nextBeatTime, this.currentBeat);

      const isDownbeat = this.currentBeat % this.beatsPerBar === 0;
      if (this.onBeat) {
        // Schedule callback slightly before audio plays
        const delay = Math.max(0, (this.nextBeatTime - this.audioCtx.currentTime) * 1000);
        setTimeout(() => {
          this.onBeat?.(this.currentBeat, isDownbeat);
        }, delay);
      }

      const secondsPerBeat = 60.0 / this.bpm;
      this.nextBeatTime += secondsPerBeat;
      this.currentBeat++;
    }

    this.timerId = window.setTimeout(() => this.scheduler(), this.schedulerInterval);
  }

  private scheduleClick(time: number, beatIndex: number): void {
    if (!this.audioCtx) return;

    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();

    osc.connect(gain);
    gain.connect(this.audioCtx.destination);

    const isDownbeat = beatIndex % this.beatsPerBar === 0;
    osc.frequency.value = isDownbeat ? 1000 : 800;
    gain.gain.value = isDownbeat ? 0.5 : 0.3;

    osc.start(time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
    osc.stop(time + 0.05);
  }
}

// Singleton
export const metronome = new Metronome();
