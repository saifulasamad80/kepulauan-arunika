export type AudioCueId =
  | 'bell_three'
  | 'tempo_fast'
  | 'tempo_slow'
  | 'bell_soft'
  | 'bell_loud'
  | 'pattern_clap_rest'
  | 'knock_two';

const MAX_GAIN = 0.4;
let context: AudioContext | undefined;
let masterGain: GainNode | undefined;
let activeSources: OscillatorNode[] = [];
type AudioWindow = Window & typeof globalThis & { webkitAudioContext?: typeof AudioContext };
function getAudioContext(): AudioContext | undefined {
  if (context) return context;
  if (typeof window === 'undefined') return undefined;
  const audioWindow = window as AudioWindow;
  const Context = window.AudioContext ?? audioWindow.webkitAudioContext;
  if (!Context) return undefined;
  try {
    context = new Context();
    masterGain = context.createGain();
    masterGain.gain.value = MAX_GAIN;
    masterGain.connect(context.destination);
    return context;
  } catch {
    context = undefined;
    masterGain = undefined;
    return undefined;
  }
}
export function isAudioSynthSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const audioWindow = window as AudioWindow;
  return Boolean(window.AudioContext ?? audioWindow.webkitAudioContext);
}
export function stopAudioCue(): void {
  activeSources.forEach((source) => {
    try {
      source.stop();
    } catch {
      // A source that already ended is safely ignored.
    }
    source.disconnect();
  });
  activeSources = [];
}
function scheduleTone(start: number, duration: number, frequency: number, gain: number, type: OscillatorType): void {
  const audioContext = getAudioContext();
  if (!audioContext || !masterGain) return;
  const oscillator = audioContext.createOscillator();
  const envelope = audioContext.createGain();
  const safeGain = Math.min(Math.max(gain, 0), MAX_GAIN);
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  envelope.gain.setValueAtTime(0.0001, start);
  envelope.gain.exponentialRampToValueAtTime(Math.max(safeGain, 0.0001), start + 0.015);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(envelope);
  envelope.connect(masterGain);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
  activeSources.push(oscillator);
}
function scheduleBell(start: number, gain: number): void {
  scheduleTone(start, 0.42, 880, gain, 'sine');
  scheduleTone(start, 0.34, 1320, gain * 0.45, 'sine');
}
function scheduleWoodKnock(start: number, gain: number): void {
  scheduleTone(start, 0.12, 180, gain, 'triangle');
  scheduleTone(start, 0.08, 620, gain * 0.35, 'square');
}
function scheduleClap(start: number): void {
  scheduleTone(start, 0.08, 420, 0.18, 'square');
  scheduleTone(start, 0.05, 760, 0.1, 'triangle');
}
function scheduleCue(cueId: AudioCueId, start: number): void {
  switch (cueId) {
    case 'bell_three':
      [0, 0.55, 1.1].forEach((offset) => scheduleBell(start + offset, 0.24));
      break;
    case 'tempo_fast':
      [0, 0.22, 0.44, 0.66, 0.88, 1.1].forEach((offset) => scheduleWoodKnock(start + offset, 0.2));
      break;
    case 'tempo_slow':
      [0, 0.65, 1.3, 1.95].forEach((offset) => scheduleWoodKnock(start + offset, 0.2));
      break;
    case 'bell_soft':
      scheduleBell(start, 0.08);
      break;
    case 'bell_loud':
      scheduleBell(start, 0.36);
      break;
    case 'pattern_clap_rest':
      [0, 0.24, 0.96, 1.2].forEach((offset) => scheduleClap(start + offset));
      break;
    case 'knock_two':
      scheduleWoodKnock(start, 0.27);
      scheduleWoodKnock(start + 0.42, 0.27);
      break;
  }
}
export function playAudioCue(cueId: AudioCueId): boolean {
  stopAudioCue();
  const audioContext = getAudioContext();
  if (!audioContext) return false;
  if (audioContext.state === 'suspended') void audioContext.resume();
  scheduleCue(cueId, audioContext.currentTime + 0.02);
  return true;
}