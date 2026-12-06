export type GamingSoundCue =
  | 'click'
  | 'sector'
  | 'modalOpen'
  | 'success'
  | 'error';

let sharedAudioCtx: AudioContext | null = null;
let audioMuted = false;

export function isGameAudioMuted(): boolean {
  return audioMuted;
}

export function setGameAudioMuted(muted: boolean): void {
  audioMuted = muted;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem('zaid_hud_audio_muted', muted ? '1' : '0');
    } catch {
      // ignore storage quota errors
    }
  }
}

export function initGameAudioPreference(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    audioMuted = window.localStorage.getItem('zaid_hud_audio_muted') === '1';
  } catch {
    audioMuted = false;
  }
  return audioMuted;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtor) return null;

  if (!sharedAudioCtx) {
    try {
      sharedAudioCtx = new AudioCtor();
    } catch {
      return null;
    }
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function playTone(
  ctx: AudioContext,
  startTime: number,
  freqStart: number,
  freqEnd: number,
  duration: number,
  type: OscillatorType,
  peakGain: number,
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(2800, startTime);

  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, startTime);
  osc.frequency.exponentialRampToValueAtTime(
    Math.max(40, freqEnd),
    startTime + duration,
  );

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.015);
}

/**
 * Plays synthesized AAA gaming HUD UI audio cues on user interaction.
 */
export function playGameSound(cue: GamingSoundCue): void {
  if (audioMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  switch (cue) {
    case 'sector':
      playTone(ctx, now, 340, 680, 0.11, 'triangle', 0.075);
      playTone(ctx, now + 0.06, 520, 920, 0.14, 'sine', 0.06);
      break;
    case 'modalOpen':
      playTone(ctx, now, 440, 660, 0.09, 'triangle', 0.06);
      playTone(ctx, now + 0.055, 660, 990, 0.14, 'sine', 0.055);
      break;
    case 'success':
      playTone(ctx, now, 523.25, 659.25, 0.1, 'triangle', 0.07);
      playTone(ctx, now + 0.08, 659.25, 783.99, 0.16, 'sine', 0.075);
      break;
    case 'error':
      playTone(ctx, now, 220, 150, 0.14, 'sawtooth', 0.05);
      playTone(ctx, now + 0.1, 180, 120, 0.16, 'sawtooth', 0.045);
      break;
    case 'click':
    default:
      playTone(ctx, now, 620, 480, 0.065, 'triangle', 0.05);
      break;
  }
}
