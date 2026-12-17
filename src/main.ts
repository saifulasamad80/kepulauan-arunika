import './style.css';
import { loadArunikaData } from './data/loader.ts';
import { renderQuestionVisual } from './media/visualRenderer.ts';
import { isAudioSynthSupported, playAudioCue, stopAudioCue, type AudioCueId } from './media/audioSynth.ts';
import { getTtsState, onTtsStatusChange, speakText, stopSpeech } from './media/tts.ts';
import { createGame } from './game/engine.ts';
import { getIslandGuardian } from './game/guardians.ts';
import { buyShopItem, toggleEquipItem, type ShopItemId } from './game/shop.ts';
import { claimDailyQuest, recordDailyProgress } from './game/dailyQuests.ts';
import { buildProgressOverview, EXPLORER_AVATARS, EXPLORER_HATS, loadProgress, resetProgress, saveProgress, type AvatarId, type HatId, type StoredProgress } from './game/storage.ts';
import { markZoneVisited } from './game/collection.ts';
import { getCompanionUnlockHint, isCompanionUnlocked } from './game/companions.ts';
import { PARENTAL_GATE_ANSWER, renderParentPanel, renderParentalGate } from './ui/parentPanel.ts';
import { mountIslandExplorer, type IslandExplorer } from './ui/islandExplorer.ts';
import { registerPwaServiceWorker } from './media/pwa.ts';
import { playGameSfx, setSfxMuted } from './media/gameSfx.ts';
import type { ZoneId } from './world/openWorldLayout.ts';

registerPwaServiceWorker();

const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('Elemen #app tidak ditemukan.');
const app: HTMLElement = root;
const data = loadArunikaData();
const progress = loadProgress();
setSfxMuted(progress.soundMuted);
const game = createGame(data.questions, progress.questionProgress, progress.earnedRewards, progress.avatarId, progress.coins);
const islandMeta: Record<string, { name: string; icon: string }> = { LW: { name: 'Lembah Warna', icon: '🌈' }, TP: { name: 'Teluk Pola', icon: '🔷' }, RA: { name: 'Rimba Air', icon: '💧' }, PE: { name: 'Pulau Embun', icon: '🌿' }, HB: { name: 'Hutan Bunyi', icon: '🎵' }, KJ: { name: 'Kampung Jembatan', icon: '🌉' } };
let adultScreen: 'gate' | 'panel' | undefined;
let gateWrong = false;
let resetArmed = false;
let explorer: IslandExplorer | undefined;
let worldVisible = true;
const escapeHtml = (value: string): string => value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character] ?? character));
const button = (label: string, action: string, className = 'button button-primary', extra = ''): string => `<button class="${className}" type="button" data-action="${action}" ${extra}>${label}</button>`;
const ttsStatus = (): string => getTtsState().status === 'unsupported' ? 'TTS tidak tersedia di browser ini.' : getTtsState().status === 'speaking' ? 'Sedang membacakan.' : 'Siap dibacakan.';
type AudioCueControl = { cueId: AudioCueId; label: string; description: string };
const audioCueControls: Record<string, AudioCueControl[]> = {
  'ARU-07-08-HB-001': [{ cueId: 'bell_three', label: 'Putar Bunyi Lonceng', description: 'Dengarkan jumlah denting lonceng dengan saksama.' }],
  'ARU-07-08-HB-002': [{ cueId: 'pattern_clap_rest', label: 'Dengarkan pola tepuk', description: 'Tepuk, tepuk, jeda; pola ini diulang dua kali.' }],
  'ARU-07-08-HB-006': [{ cueId: 'knock_two', label: 'Putar Kode Ketukan', description: 'Dengarkan jumlah ketukan kayu dengan saksama.' }],
  'ARU-07-08-HB-007': [
    { cueId: 'tempo_fast', label: 'Irama Cepat', description: 'Ketukan cepat dengan jarak pendek.' },
    { cueId: 'tempo_slow', label: 'Irama Lambat', description: 'Ketukan lambat dengan jeda lebih panjang.' },
  ],
  'ARU-07-08-HB-011': [
    { cueId: 'bell_soft', label: 'Lonceng Pelan', description: 'Denting lonceng yang lembut.' },
    { cueId: 'bell_loud', label: 'Lonceng Lebih Keras', description: 'Denting lebih kuat, tetap dibatasi agar aman.' },
  ],
};
function getAudioCueControls(questionId: string): AudioCueControl[] { return audioCueControls[questionId] ?? []; }
function renderAudioControls(questionId: string): string {
  const controls = getAudioCueControls(questionId);
  if (!controls.length) return '';
  const buttons = controls.map((control) => button(`🎧 ${control.label}`, `audio:${control.cueId}`, 'button button-secondary')).join('');
  const supportNote = isAudioSynthSupported() ? 'Gunakan tombol untuk mendengarkan bunyi. Bunyi sebelumnya berhenti saat bunyi baru diputar.' : 'Bunyi tidak tersedia di browser ini. Gunakan keterangan teks berikut sebagai alternatif.';
  return `<section class="audio-panel" aria-labelledby="audio-panel-title"><h2 id="audio-panel-title">🎧 Dengarkan Bunyi Petualangan</h2><p class="audio-note">${supportNote}</p><div class="audio-controls">${buttons}</div><ul class="audio-descriptions">${controls.map((control) => `<li>${escapeHtml(control.description)}</li>`).join('')}</ul><p class="audio-status" role="status" aria-live="polite">Siap memutar bunyi.</p></section>`;
}
const avatar = (avatarId: AvatarId): { label: string; icon: string; description: string } => EXPLORER_AVATARS.find((item) => item.id === avatarId) ?? EXPLORER_AVATARS[0];
const avatarBadge = (avatarId: AvatarId): string => { const selected = avatar(avatarId); return `<span class="avatar-badge" title="${escapeHtml(selected.description)}" aria-label="Avatar: ${escapeHtml(selected.label)}">${selected.icon} <span>${escapeHtml(selected.label)}</span></span>`; };
const avatarChoices = (selectedId: AvatarId, visitedZones: StoredProgress['visitedZones']): string => `<div class="avatar-grid" role="radiogroup" aria-label="Pilih teman penjelajah">${EXPLORER_AVATARS.map((item) => { const unlocked = isCompanionUnlocked(item.id, visitedZones, selectedId); return `<button class="avatar-choice ${item.id === selectedId ? 'avatar-selected' : ''}" type="button" data-action="set-avatar:${item.id}" role="radio" aria-checked="${item.id === selectedId}" ${unlocked ? '' : 'disabled aria-disabled="true"'}><span class="avatar-icon" aria-hidden="true">${unlocked ? item.icon : '🔒'}</span><strong>${escapeHtml(item.label)}</strong><small>${escapeHtml(unlocked ? item.description : getCompanionUnlockHint(item.id))}</small></button>`; }).join('')}</div>`;
const overview = () => buildProgressOverview(data.questions, storedProgress());
const islandProgress = (code: string): { completed: number; total: number } => { const questions = game.getIslandQuestions(code); const saved = game.getState().questionProgress; return { completed: questions.filter((question) => saved[question.item.question_id]?.completed).length, total: questions.length }; };
const completedIds = (): ReadonlySet<string> => { const saved = game.getState().questionProgress; return new Set(data.questions.map(({ item }) => item.question_id).filter((id) => saved[id]?.completed)); };
const storedProgress = (): StoredProgress => { const state = game.getState(); return { ...progress, avatarId: state.avatarId, questionProgress: state.questionProgress, earnedRewards: state.earnedRewards, coins: state.coins }; };
const replaceStoredProgress = (next: StoredProgress): void => { progress.coins = next.coins; progress.ownedItems = [...next.ownedItems]; progress.equippedItems = [...next.equippedItems]; progress.dailyQuestState = { ...next.dailyQuestState, progress: { ...next.dailyQuestState.progress }, claimedIds: [...next.dailyQuestState.claimedIds] }; game.setCoins(next.coins); saveProgress(storedProgress()); };
let bonusChestQuestionId: string | undefined;
const recordChallengeProgress = (zone: ZoneId, questionId: string): void => { const current = storedProgress(); const nextState = recordDailyProgress(current.dailyQuestState, progress.dailyQuestState.dateKey, { type: 'challenge_completed', zone, questionId }); replaceStoredProgress({ ...current, dailyQuestState: nextState }); };
const rewardGoldenChest = (): void => { const current = storedProgress(); const nextState = recordDailyProgress(current.dailyQuestState, progress.dailyQuestState.dateKey, { type: 'golden_chest_opened' }); replaceStoredProgress({ ...current, coins: current.coins + 30, dailyQuestState: nextState }); playGameSfx('chest_open'); explorer?.triggerCelebration(0xffd54f); explorer?.openGoldenChest(); bonusChestQuestionId = undefined; };
const hatChoices = (selectedId: HatId): string => `<div class="avatar-grid" role="radiogroup" aria-label="Pilih topi penjelajah">${EXPLORER_HATS.map((item) => `<button class="avatar-choice ${item.id === selectedId ? 'avatar-selected' : ''}" type="button" data-action="set-hat:${item.id}" role="radio" aria-checked="${item.id === selectedId}"><span class="avatar-icon" aria-hidden="true">${item.icon}</span><strong>${escapeHtml(item.label)}</strong><small>${escapeHtml(item.description)}</small></button>`).join('')}</div>`;

function renderOnboarding(): string { return `<section class="shell"><header class="hero"><p class="eyebrow">Kepulauan Arunika · Mode Prototipe</p><h1>Halo, Penjelajah!</h1><p class="lead">Dari Alun-Alun Utama, ayo berjalan, menemukan habitat, dan belajar sambil bertualang.</p><div class="prototype-banner">Menunggu Tinjauan Guru/SME &amp; Aset Final</div></header><section class="panel onboarding"><h2>Siap bertualang?</h2><p>Nama panggilan boleh diisi, tetapi tidak wajib. Data tetap di browser ini.</p><label class="field-label" for="player-name">Nama panggilan</label><input id="player-name" class="text-input" maxlength="24" autocomplete="off" value="${escapeHtml(progress.playerNickname)}" placeholder="Contoh: Bintang" /><p class="field-label">Kelompok usia</p><div class="age-choice"><span class="age-selected">7–8 tahun · Aktif</span><span class="age-disabled">5–6 tahun · Segera Hadir</span><span class="age-disabled">9–10 tahun · Segera Hadir</span></div>${button('Mulai Bertualang', 'start')}</section></section>`; }

function renderMap(): string { const state = game.getState(); const tiles = Object.entries(islandMeta).map(([code, meta]) => { const island = islandProgress(code); const complete = island.completed === island.total && island.total > 0; return `<article class="island-tile island-ready"><span class="island-icon">${meta.icon}</span><h2>${meta.name}</h2><p>${island.total} soal · ${complete ? 'Selesai' : `${island.completed}/${island.total} selesai`}</p>${button(complete ? 'Main Lagi' : 'Jelajahi', `play-island:${code}`)}</article>`; }).join(''); return `<section class="shell"><header class="compact-hero"><p class="eyebrow">${state.playerName ? `Hai, ${escapeHtml(state.playerName)}!` : 'Peta petualangan'}</p><div class="map-avatar">${avatarBadge(state.avatarId)}</div><h1>Peta Kepulauan Arunika</h1><p class="lead">${overview().completedQuestions}/80 soal selesai · ${overview().completedIslands}/6 pulau selesai.</p><p class="field-label">Ganti teman penjelajah</p>${avatarChoices(state.avatarId, progress.visitedZones)}<p class="field-label">Pilih topi penjelajah</p>${hatChoices(progress.hatId)}<div class="map-actions">${button('Panel Guru &amp; Orang Tua', 'open-parent-panel', 'button button-secondary')}</div></header><section class="panel"><div class="island-map">${tiles}</div></section></section>`; }

function renderAnswer(question: ReturnType<typeof game.getCurrentQuestion>, state: ReturnType<typeof game.getState>): string { const sequence = question.normalizedFormat === 'sequencing' && Array.isArray(question.item.correct_answer); if (sequence) return `<div class="sequence-list" aria-label="Urutan langkah">${state.sequence.map((item, index) => `<div class="sequence-row"><span class="sequence-number">${index + 1}</span><span>${escapeHtml(item)}</span><span class="sequence-moves">${button('Naik', `sequence-up:${index}`, 'button button-small', index === 0 ? 'disabled' : '')}${button('Turun', `sequence-down:${index}`, 'button button-small', index === state.sequence.length - 1 ? 'disabled' : '')}</span></div>`).join('')}</div>${button('Reset Urutan', 'sequence-reset', 'button button-secondary')}`; return `<div class="answer-options" role="radiogroup" aria-label="Pilihan jawaban">${question.item.answer_options.map((option) => `<button class="answer-option ${state.selectedAnswer === option ? 'answer-selected' : ''}" type="button" data-action="answer" data-answer="${escapeHtml(option)}" role="radio" aria-checked="${state.selectedAnswer === option}">${escapeHtml(option)}</button>`).join('')}</div>`; }

function renderPlay(inChallenge = false): string {
  const state = game.getState();
  const question = game.getCurrentQuestion();
  const islandQuestions = game.getIslandQuestions(state.islandCode);
  const isFinalQuestion = state.questionIndex === islandQuestions.length - 1;
  const guardian = getIslandGuardian(state.islandCode);
  const sequence = question.normalizedFormat === 'sequencing' && Array.isArray(question.item.correct_answer);
  const correct = state.result === 'correct';
  const canContinue = correct || (!inChallenge && state.explanationVisible);
  const feedback = state.result === 'correct'
    ? `<div class="feedback feedback-correct" role="status"><strong>Hebat! ${escapeHtml(question.item.feedback_correct)}</strong><p>${escapeHtml(question.item.explanation)}</p><p class="reward">🎁 Hadiah: ${escapeHtml(question.item.reward_or_outcome)}</p></div>`
    : state.result === 'incorrect'
      ? `<div class="feedback feedback-try" role="status"><strong>${escapeHtml(question.item.feedback_incorrect)}</strong><p>Belum tepat, tidak apa-apa. Coba lagi dengan tenang!</p>${state.explanationVisible ? `<p>${escapeHtml(question.item.explanation)}</p>` : ''}</div>`
      : '';
  const checkDisabled = !sequence && !state.selectedAnswer.trim() ? 'disabled' : '';
  const wellness = state.wellnessBreakPending ? `<div${inChallenge ? '' : ' class="wellness-backdrop"'}><aside class="wellness-card" ${inChallenge ? '' : 'role="dialog" aria-modal="true"'} aria-labelledby="wellness-title"><p class="eyebrow">Waktu bernapas</p><h2 id="wellness-title">Hebat, kamu sudah menyelesaikan ${state.sessionCompletedCount} soal!</h2><p>Yuk istirahatkan mata sebentar, minum air, atau regangkan tangan.</p><div class="completion-actions">${button('Lanjut Bermain', 'continue-break')}${button('Istirahat &amp; Kembali ke Peta', 'take-break', 'button button-secondary')}</div></aside></div>` : '';
  const guardianCard = isFinalQuestion ? `<aside class="guardian-card" aria-labelledby="guardian-title"><h2 id="guardian-title"><span class="guardian-icon" aria-hidden="true">${guardian.icon}</span> Tantangan Guardian Pulau</h2><p><strong>${escapeHtml(guardian.name)}</strong> menyapa:</p><p>${escapeHtml(guardian.greeting)}</p></aside>` : '';
  const worldButton = !worldVisible ? button('Kembali ke Jelajah 3D', 'open-world', 'button button-secondary') : '';
  const next = inChallenge ? button('Kembali ke Dunia 3D', 'close-world-modal') : button('Lanjut Petualangan', 'next');
  const answer = inChallenge && correct ? '' : renderAnswer(question, state) + (state.hintVisible ? `<div class="hint"><strong>Petunjuk:</strong> ${escapeHtml(question.item.hint)}</div>` : button('Minta Petunjuk', 'hint', 'button button-hint'));
  return `<section class="shell"><header class="game-header"><div><p class="eyebrow">${avatarBadge(state.avatarId)} · ${escapeHtml(islandMeta[state.islandCode]?.name ?? state.islandCode)} · Soal ${state.questionIndex + 1} dari ${islandQuestions.length}</p>${inChallenge ? '' : `<h1>Petualangan ${state.questionIndex + 1}</h1>`}</div>${inChallenge ? '' : `<div class="progress-track" aria-label="Progres pulau"><span style="width:${((state.questionIndex + 1) / islandQuestions.length) * 100}%"></span></div>`}</header><section class="panel gameplay" ${inChallenge && state.wellnessBreakPending ? 'inert' : ''}>${guardianCard}<p class="trigger">${escapeHtml(question.item.gameplay_trigger)}</p><h2 class="question-prompt" tabindex="-1">${escapeHtml(question.item.question_text)}</h2>${renderQuestionVisual(question)}${renderAudioControls(question.item.question_id)}${answer}${feedback}${!canContinue ? button('Periksa Jawaban', 'check', 'button button-primary', checkDisabled) : next}${canContinue && !correct ? button('Lihat Penjelasan', 'explain', 'button button-secondary') : ''}${worldButton}${inChallenge ? '' : button('Kembali ke Peta', 'back-map', 'quiet-link')}<div class="tts-actions">${button('🔊 Bacakan Soal', 'speak', 'button button-secondary')}${button('⏹ Hentikan', 'stop', 'button button-secondary')}<span class="tts-status" role="status" aria-live="polite">${ttsStatus()}</span></div></section>${wellness}</section>`;
}

function renderComplete(): string { const state = game.getState(); const guardian = getIslandGuardian(state.islandCode); return `<section class="shell"><header class="hero complete-hero"><p class="eyebrow">${avatarBadge(state.avatarId)} · ${escapeHtml(islandMeta[state.islandCode]?.name ?? state.islandCode)} selesai!</p><h1>Petualanganmu hebat!</h1><p class="lead">Kamu sudah menyelesaikan semua soal di pulau ini dengan terus mencoba dan belajar.</p><div class="prototype-banner">🌟 Pulau ditaklukkan</div></header><section class="panel"><div class="guardian-card"><h2><span class="guardian-icon" aria-hidden="true">${guardian.icon}</span> Lencana Penjaga Pulau</h2><div class="guardian-badge">${escapeHtml(guardian.victoryBadge)}</div><p>${escapeHtml(guardian.closingLine)}</p></div><h2>Hadiah cerita yang terkumpul</h2><ul class="reward-list">${state.earnedRewards.map((reward) => `<li>🎁 ${escapeHtml(reward)}</li>`).join('')}</ul><div class="completion-actions">${button('Main Lagi', 'replay')}${button('Kembali ke Peta', 'back-map', 'button button-secondary')}</div></section></section>`; }

function closeWorldChallenge(): void { if (!explorer?.isChallengeOpen() || game.getState().wellnessBreakPending) return; stopSpeech(); stopAudioCue(); explorer.closeChallenge(completedIds()); }
function render(): void {
  explorer?.dispose(); explorer = undefined;
  const { screen, islandCode, avatarId } = game.getState();
  const showWorld = !adultScreen && screen === 'island_play' && worldVisible;
  app.innerHTML = showWorld ? '<section class="shell" id="island-explorer"></section>' : adultScreen === 'gate' ? renderParentalGate(gateWrong) : adultScreen === 'panel' ? renderParentPanel(overview(), resetArmed) : screen === 'onboarding' ? renderOnboarding() : screen === 'map' ? renderMap() : screen === 'island_play' ? renderPlay() : renderComplete();
  const worldHost = app.querySelector<HTMLElement>('#island-explorer');
  if (worldHost) { const guardian = getIslandGuardian(islandCode); explorer = mountIslandExplorer(worldHost, { avatarId, hatId: progress.hatId, questions: data.questions, equippedItems: new Set(progress.equippedItems), initialZone: islandCode as ZoneId, avatarBadge: avatarBadge(avatarId), total: data.questions.length, victoryBadge: guardian.victoryBadge, completedIds: completedIds(), shopProgress: storedProgress(), collectionProgress: storedProgress, onZoneVisited: (zone: ZoneId) => { const next = markZoneVisited(storedProgress(), zone); progress.visitedZones = [...next.visitedZones]; saveProgress(next); }, onSelectCompanion: (nextAvatarId) => { if (!isCompanionUnlocked(nextAvatarId, progress.visitedZones, game.getState().avatarId)) return avatarBadge(game.getState().avatarId); game.setAvatar(nextAvatarId); progress.avatarId = nextAvatarId; saveProgress(storedProgress()); return avatarBadge(nextAvatarId); }, onShopBuy: (itemId: ShopItemId) => { const result = buyShopItem(storedProgress(), itemId); if (result.success) replaceStoredProgress(result.progress); return result; }, onShopToggleEquip: (itemId: ShopItemId) => { const next = toggleEquipItem(storedProgress(), itemId); replaceStoredProgress(next); return next; }, onDailyQuestClaim: (questId: string) => { const next = claimDailyQuest(storedProgress(), progress.dailyQuestState.dateKey, questId); replaceStoredProgress(next); return next; }, onSoundMutedChange: (muted: boolean) => { progress.soundMuted = muted; saveProgress(storedProgress()); }, onCloseChallenge: closeWorldChallenge, onInteract: (id, zone) => { if (id === 'SHOP') return; if (id === 'GOLDEN_CHEST') { const bonusQuestion = data.questions.find((question) => question.islandCode === zone && !completedIds().has(question.item.question_id)) ?? data.questions.find((question) => question.islandCode === zone); if (!bonusQuestion) return; bonusChestQuestionId = bonusQuestion.item.question_id; game.openIsland(zone); game.openQuestionById(bonusChestQuestionId); explorer?.showChallenge(renderPlay(true), game.getState().wellnessBreakPending); return; } bonusChestQuestionId = undefined; if (zone !== game.getState().islandCode) game.openIsland(zone); game.openQuestionById(id); if (game.getCurrentQuestion().item.question_id === id) explorer?.showChallenge(renderPlay(true), game.getState().wellnessBreakPending); } }); }
  window.scrollTo({ top: 0, behavior: 'auto' });
}
function persist(): void { const state = game.getState(); saveProgress({ ...storedProgress(), playerNickname: state.playerName || progress.playerNickname }); }

render();
onTtsStatusChange(() => { const status = app.querySelector<HTMLElement>('.tts-status'); if (status) status.textContent = ttsStatus(); });
app.addEventListener('click', (event) => {
  const target = (event.target as HTMLElement).closest<HTMLElement>('[data-action]');
  if (!target) return;
  const [action, rawValue] = (target.dataset.action ?? '').split(':');
  const value = Number(rawValue);
  if (action === 'start') { game.start(app.querySelector<HTMLInputElement>('#player-name')?.value ?? ''); worldVisible = true; game.openIsland('HUB'); }
  else if (action === 'set-avatar') { const name = app.querySelector<HTMLInputElement>('#player-name')?.value ?? ''; game.setAvatar(rawValue as AvatarId); render(); const restoredInput = app.querySelector<HTMLInputElement>('#player-name'); if (restoredInput) restoredInput.value = name; return; }
  else if (action === 'set-hat') { progress.hatId = rawValue as HatId; persist(); render(); return; }
  else if (action === 'play-island') { worldVisible = true; game.openIsland(rawValue ?? ''); }
  else if (action === 'open-parent-panel') { adultScreen = 'gate'; gateWrong = false; resetArmed = false; }
  else if (action === 'submit-gate') { const answer = app.querySelector<HTMLInputElement>('#gate-answer')?.value.trim(); if (answer === PARENTAL_GATE_ANSWER) { adultScreen = 'panel'; gateWrong = false; } else gateWrong = true; }
  else if (action === 'arm-reset') resetArmed = true;
  else if (action === 'reset-progress') { resetProgress(); window.location.reload(); return; }
  else if (action === 'back-map') { stopSpeech(); stopAudioCue(); adultScreen = undefined; worldVisible = false; game.openMap(); }
  else if (action === 'open-questions' || action === 'open-world') { stopSpeech(); stopAudioCue(); worldVisible = action === 'open-world'; render(); return; }
  else if (action === 'close-world-modal') { closeWorldChallenge(); return; }
  else if (action === 'world-complete') game.completeIsland(game.getState().islandCode);
  else if (action === 'answer') game.choose(target.dataset.answer ?? '');
  else if (action === 'hint') game.showHint();
  else if (action === 'check') { const question = game.getCurrentQuestion(); const before = game.getState(); const wasCompleted = before.questionProgress[question.item.question_id]?.completed ?? false; game.checkAnswer(); const after = game.getState(); if (after.result === 'correct') { if (!wasCompleted) { playGameSfx('correct'); explorer?.triggerCelebration(0xb7e9a7); recordChallengeProgress(after.islandCode as ZoneId, question.item.question_id); } if (bonusChestQuestionId === question.item.question_id) rewardGoldenChest(); } }
  else if (action === 'explain') game.showExplanation();
  else if (action === 'continue-break') game.continueAfterWellnessBreak();
  else if (action === 'take-break') { stopSpeech(); stopAudioCue(); game.takeWellnessBreak(); }
  else if (action === 'next') { stopSpeech(); stopAudioCue(); game.nextQuestion(); }
  else if (action === 'replay') { stopSpeech(); stopAudioCue(); game.replayIsland(); }
  else if (action === 'sequence-up') game.moveSequence(value, -1);
  else if (action === 'sequence-down') game.moveSequence(value, 1);
  else if (action === 'sequence-reset') game.resetSequence();
  else if (action === 'audio') { const status = target.closest<HTMLElement>('.audio-panel')?.querySelector<HTMLElement>('.audio-status'); playAudioCue(rawValue as AudioCueId); if (status) status.textContent = 'Bunyi sedang diputar.'; return; }
  else if (action === 'speak') { speakText(game.getCurrentQuestion().item.question_text); return; }
  else if (action === 'stop') { stopSpeech(); return; }
  persist();
  if (explorer?.isChallengeOpen() && game.getState().screen === 'island_play') explorer.showChallenge(renderPlay(true), game.getState().wellnessBreakPending); else render();
});
app.addEventListener('input', (event) => { const target = event.target as HTMLInputElement; if (target.id === 'player-name') progress.playerNickname = target.value; });
