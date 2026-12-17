type SfxAudioWindow = Window & typeof globalThis & { webkitAudioContext?: typeof AudioContext };

export type GameSfxKind = 'jump' | 'correct' | 'shop_buy' | 'quest_claim' | 'chest_open';

const MAX_GAIN = 0.28;
let muted = false;
let context: AudioContext | undefined;
let masterGain: GainNode | undefined;

function getAudioContext(): AudioContext | undefined {
  if (context) return context;
  if (typeof window === 'undefined') return undefined;
  const audioWindow = window as SfxAudioWindow;
  const Context = window.AudioContext ?? audioWindow.webkitAudioContext;
  if (!Context) return undefined;
  try {
    context = new Context();
    masterGain = context.createGain();
    masterGain.gain.value = MAX_GAIN;
    masterGain.connect(context.destination);
    return context;
  } catch (error) {
    console.warn('Game SFX tidak tersedia.', error);
    context = undefined;
    masterGain = undefined;
    return undefined;
  }
}

export function setSfxMuted(value: boolean): void { muted = value; }
export function isSfxMuted(): boolean { return muted; }

function tone(start: number, duration: number, frequency: number, gain: number, type: OscillatorType): void {
  const audioContext = getAudioContext();
  if (!audioContext || !masterGain) return;
  try {
    const oscillator = audioContext.createOscillator();
    const envelope = audioContext.createGain();
    const safeGain = Math.min(Math.max(gain, 0), MAX_GAIN);
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.exponentialRampToValueAtTime(Math.max(safeGain, 0.0001), start + 0.012);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(envelope);
    envelope.connect(masterGain);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  } catch (error) {
    console.warn('Game SFX gagal dijadwalkan.', error);
  }
}

function schedule(kind: GameSfxKind, start: number): void {
  switch (kind) {
    case 'jump': tone(start, 0.18, 330, 0.2, 'triangle'); tone(start + 0.08, 0.2, 520, 0.16, 'sine'); break;
    case 'correct': tone(start, 0.22, 660, 0.22, 'sine'); tone(start + 0.14, 0.3, 880, 0.22, 'sine'); break;
    case 'shop_buy': tone(start, 0.12, 980, 0.18, 'square'); tone(start + 0.1, 0.18, 1320, 0.16, 'sine'); break;
    case 'quest_claim': [0, 0.13, 0.26].forEach((offset, index) => tone(start + offset, 0.22, [523, 659, 784][index]!, 0.2, 'sine')); break;
    case 'chest_open': [0, 0.12, 0.24, 0.36].forEach((offset, index) => tone(start + offset, 0.3, [392, 523, 659, 1047][index]!, 0.18, 'sine')); break;
  }
}

export function playGameSfx(kind: GameSfxKind): void {
  if (muted) return;
  const audioContext = getAudioContext();
  if (!audioContext) return;
  if (audioContext.state === 'suspended') void audioContext.resume().catch((error: unknown) => console.warn('Game SFX tidak dapat melanjutkan audio.', error));
  schedule(kind, audioContext.currentTime + 0.01);
}