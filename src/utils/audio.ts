/**
 * Lightweight Web Audio synthesizer for crisp science-lab feedback sounds.
 * No external MP3 files required; works offline inside the browser.
 */

export interface AudioSettings {
  enabled: boolean;
  volume: number; // 0..1
}

const STORAGE_KEY = 'magnetic_lab_audio_settings_v1';

let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function loadAudioSettings(): AudioSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { enabled: true, volume: 0.6 };
    const parsed = JSON.parse(raw) as Partial<AudioSettings>;
    return {
      enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : true,
      volume: typeof parsed.volume === 'number' ? Math.max(0, Math.min(1, parsed.volume)) : 0.6,
    };
  } catch {
    return { enabled: true, volume: 0.6 };
  }
}

export function saveAudioSettings(settings: AudioSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType,
  settings: AudioSettings,
  delay = 0,
  endFrequency?: number
): void {
  if (!settings.enabled || settings.volume <= 0.01) return;
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);
  if (endFrequency !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFrequency), now + duration);
  }

  const peak = 0.16 * settings.volume;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(peak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export const labSound = {
  click(settings: AudioSettings) {
    playTone(540, 0.06, 'sine', settings, 0, 680);
  },
  snap(settings: AudioSettings) {
    playTone(420, 0.09, 'triangle', settings, 0, 260);
  },
  correct(settings: AudioSettings) {
    playTone(523.25, 0.14, 'triangle', settings, 0);
    playTone(659.25, 0.14, 'triangle', settings, 0.09);
    playTone(783.99, 0.24, 'sine', settings, 0.18);
  },
  wrong(settings: AudioSettings) {
    playTone(220, 0.18, 'sawtooth', settings, 0, 170);
    playTone(170, 0.22, 'triangle', settings, 0.14, 130);
  },
  clueUnlocked(settings: AudioSettings) {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      playTone(freq, 0.22, 'sine', settings, i * 0.09);
    });
  },
  vaultOpen(settings: AudioSettings) {
    playTone(110, 0.65, 'sawtooth', settings, 0, 220);
    playTone(392.0, 0.3, 'triangle', settings, 0.25);
    playTone(523.25, 0.3, 'triangle', settings, 0.4);
    playTone(659.25, 0.35, 'triangle', settings, 0.55);
    playTone(783.99, 0.65, 'sine', settings, 0.72);
    playTone(1046.5, 0.85, 'sine', settings, 0.88);
  },
};
