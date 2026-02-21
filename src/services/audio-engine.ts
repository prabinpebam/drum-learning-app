/**
 * Audio Engine — Web Audio drum synthesizer for reference pattern playback.
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function getAudioContextRef(): AudioContext | null {
  return audioCtx;
}

/**
 * Synthesize a kick drum sound.
 */
export function playKick(time?: number): void {
  const ctx = getAudioContext();
  const t = time ?? ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(150, t);
  osc.frequency.exponentialRampToValueAtTime(40, t + 0.1);

  gain.gain.setValueAtTime(1, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(t);
  osc.stop(t + 0.3);
}

/**
 * Synthesize a snare drum sound.
 */
export function playSnare(time?: number): void {
  const ctx = getAudioContext();
  const t = time ?? ctx.currentTime;

  // Noise component
  const bufferSize = ctx.sampleRate * 0.15;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const noiseFilter = ctx.createBiquadFilter();
  noiseFilter.type = 'highpass';
  noiseFilter.frequency.value = 1000;

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.6, t);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);

  noise.connect(noiseFilter);
  noiseFilter.connect(noiseGain);
  noiseGain.connect(ctx.destination);

  // Tone component
  const osc = ctx.createOscillator();
  const oscGain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(200, t);
  osc.frequency.exponentialRampToValueAtTime(100, t + 0.05);

  oscGain.gain.setValueAtTime(0.5, t);
  oscGain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);

  osc.connect(oscGain);
  oscGain.connect(ctx.destination);

  noise.start(t);
  osc.start(t);
  osc.stop(t + 0.15);
}

/**
 * Synthesize a hi-hat sound.
 */
export function playHiHat(open = false, time?: number): void {
  const ctx = getAudioContext();
  const t = time ?? ctx.currentTime;

  const duration = open ? 0.3 : 0.08;

  const bufferSize = ctx.sampleRate * duration;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 8000;
  filter.Q.value = 1.5;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.3, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  noise.start(t);
}

/**
 * Play a synthesized drum sound based on pad name.
 */
export function playDrumSound(pad: string, time?: number): void {
  switch (pad) {
    case 'kick':
      playKick(time);
      break;
    case 'snare':
      playSnare(time);
      break;
    case 'hihat':
      playHiHat(false, time);
      break;
    case 'tom1':
    case 'tom2':
    case 'tom3': {
      // Simple tom — pitched sine
      const ctx = getAudioContext();
      const t = time ?? ctx.currentTime;
      const freq = pad === 'tom1' ? 220 : pad === 'tom2' ? 180 : 140;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.5, t + 0.2);
      gain.gain.setValueAtTime(0.6, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.25);
      break;
    }
    case 'crash1':
    case 'crash2':
      playHiHat(true, time); // approximation — long noise burst
      break;
    case 'ride':
      playHiHat(true, time);
      break;
    default:
      playHiHat(false, time);
  }
}
