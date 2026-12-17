export type TtsStatus = 'idle' | 'speaking' | 'unsupported';

export interface TtsState {
  status: TtsStatus;
}

type TtsListener = (state: TtsState) => void;

let status: TtsStatus = 'idle';
const listeners = new Set<TtsListener>();

function getSynthesis(): SpeechSynthesis | undefined {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return undefined;
  return window.speechSynthesis;
}

function updateStatus(nextStatus: TtsStatus): void {
  status = nextStatus;
  const state: TtsState = { status };
  listeners.forEach((listener) => listener(state));
}

export function isTtsSupported(): boolean {
  return getSynthesis() !== undefined && typeof SpeechSynthesisUtterance !== 'undefined';
}

export function getTtsState(): TtsState {
  return { status: isTtsSupported() ? status : 'unsupported' };
}

export function onTtsStatusChange(listener: TtsListener): () => void {
  listeners.add(listener);
  listener(getTtsState());
  return () => listeners.delete(listener);
}

export function speakText(text: string): void {
  const synthesis = getSynthesis();
  if (!synthesis || typeof SpeechSynthesisUtterance === 'undefined') {
    updateStatus('unsupported');
    return;
  }

  const cleanText = text.trim();
  if (!cleanText) return;

  synthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.lang = 'id-ID';
  utterance.rate = 0.92;
  utterance.pitch = 1;

  const idVoice = synthesis.getVoices().find((voice) => voice.lang.toLowerCase() === 'id-id');
  if (idVoice) utterance.voice = idVoice;

  utterance.onstart = () => updateStatus('speaking');
  utterance.onend = () => updateStatus('idle');
  utterance.onerror = () => updateStatus('idle');
  updateStatus('speaking');
  synthesis.speak(utterance);
}

export function stopSpeech(): void {
  const synthesis = getSynthesis();
  if (!synthesis) {
    updateStatus('unsupported');
    return;
  }
  synthesis.cancel();
  updateStatus('idle');
}