import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createGame } from '../src/game/engine.ts';
import { loadArunikaData, normalizeQuestionFormat } from '../src/data/loader.ts';
import type { LoadedQuestion, QuestionFormat } from '../src/data/types.ts';
import { buildProgressOverview, loadProgress, resetProgress, saveProgress, type StoredProgress } from '../src/game/storage.ts';
import { computeCameraRelativeMove, computeFacingYaw, detectCurrentZone, getQuestionPositionById, getZoneSpawn, isBlockedByObstacle, isWalkableSurface, MEGA_MAP_BOUNDS, resolveWorldMovement } from '../src/world/openWorldLayout.ts';
import { buyShopItem, getActivePetId, toggleEquipItem } from '../src/game/shop.ts';
import { claimDailyQuest, getDailyQuestsForDate, recordDailyProgress } from '../src/game/dailyQuests.ts';
import { isSfxMuted, playGameSfx, setSfxMuted } from '../src/media/gameSfx.ts';
import { buildCollectionSummary, markZoneVisited } from '../src/game/collection.ts';
import { getCompanionUnlockHint, getNewlyUnlockedCompanion, isCompanionUnlocked } from '../src/game/companions.ts';

class MemoryStorage implements Storage {
  private readonly values = new Map<string, string>();
  get length(): number { return this.values.size; }
  clear(): void { this.values.clear(); }
  getItem(key: string): string | null { return this.values.get(key) ?? null; }
  key(index: number): string | null { return [...this.values.keys()][index] ?? null; }
  removeItem(key: string): void { this.values.delete(key); }
  setItem(key: string, value: string): void { this.values.set(key, value); }
}

function setStorage(storage: Storage): void { Object.defineProperty(globalThis, 'window', { configurable: true, value: { localStorage: storage } }); }
function question(id: string, islandCode = 'LW', correct: string | string[] = 'ya', format: QuestionFormat = 'multiple_choice', options: string[] = ['ya', 'tidak']): LoadedQuestion {
  return { islandCode, island: islandCode, normalizedFormat: format, asset: undefined, item: { question_id: id, age_group: '7-8', subject: 'Matematika', topic: 'Pola', learning_objective: 'Berlatih', question_format: format, difficulty_level: 'Mudah', gameplay_trigger: 'Tantangan', media_or_audio_cue: 'Tidak ada', question_text: id, answer_options: options, correct_answer: correct, answer_validation_note: 'Tepat', explanation: 'Penjelasan', hint: 'Petunjuk', feedback_correct: 'Bagus', feedback_incorrect: 'Coba lagi', reward_or_outcome: `Hadiah ${id}`, sme_review_status: 'Perlu Tinjauan Guru/SME' } };
}
function gameWith(...questions: LoadedQuestion[]): ReturnType<typeof createGame> { const game = createGame(questions); game.start('Anak'); game.openIsland(questions[0]!.islandCode); return game; }

test('engine membuka soal berdasarkan ID pada pulau aktif', () => { const game = gameWith(question('LW-1'), question('LW-2')); game.openQuestionById('LW-2'); assert.equal(game.getCurrentQuestion().item.question_id, 'LW-2'); });
test('engine openQuestionById berpindah lintas pulau setelah pulau dibuka', () => { const game = gameWith(question('LW-1'), question('PE-3', 'PE')); game.openIsland('PE'); game.openQuestionById('PE-3'); assert.equal(game.getCurrentQuestion().islandCode, 'PE'); });
test('engine mengabaikan jawaban kosong non-sequencing', () => { const game = gameWith(question('LW-1')); game.checkAnswer(); assert.equal(game.getState().attempts, 0); assert.equal(game.getState().result, undefined); });
test('engine menerima sequencing dengan correct_answer string[]', () => { const game = gameWith(question('LW-5', 'LW', ['dua', 'tiga', 'satu'], 'sequencing', ['satu', 'dua', 'tiga'])); game.checkAnswer(); assert.equal(game.getState().result, 'correct'); });
test('engine menerima sequencing dengan correct_answer string', () => { const game = gameWith(question('PE-3', 'PE', 'ya', 'sequencing')); game.choose('ya'); game.checkAnswer(); assert.equal(game.getState().result, 'correct'); });
test('engine replayIsland mempertahankan reward dari pulau lain', () => { const game = gameWith(question('LW-1'), question('PE-1', 'PE')); game.choose('ya'); game.checkAnswer(); game.openIsland('PE'); game.choose('ya'); game.checkAnswer(); game.replayIsland(); assert.deepEqual(game.getState().earnedRewards, ['Hadiah LW-1', 'Hadiah PE-1']); });
test('engine memicu wellness break tepat setelah soal kelima selesai', () => { const questions = Array.from({ length: 5 }, (_, index) => question(`LW-${index}`)); const game = gameWith(...questions); for (let index = 0; index < 5; index += 1) { game.choose('ya'); game.checkAnswer(); if (index < 4) game.nextQuestion(); } assert.equal(game.getState().sessionCompletedCount, 5); assert.equal(game.getState().wellnessBreakPending, true); });
test('engine continueAfterWellnessBreak membersihkan pending tanpa pindah layar', () => { const game = gameWith(question('LW-1')); game.continueAfterWellnessBreak(); assert.equal(game.getState().wellnessBreakPending, false); assert.equal(game.getState().screen, 'island_play'); });
test('engine takeWellnessBreak membersihkan pending dan membuka peta', () => { const game = gameWith(question('LW-1')); game.takeWellnessBreak(); assert.equal(game.getState().wellnessBreakPending, false); assert.equal(game.getState().screen, 'map'); });

test('storage memberi default avatar kupu dan topi pada payload lama', () => { const storage = new MemoryStorage(); setStorage(storage); storage.setItem('arunika_mvp_progress_v1', JSON.stringify({ version: 1, playerNickname: 'Lama', questionProgress: {}, earnedRewards: [] })); const progress = loadProgress(); assert.equal(progress.avatarId, 'kupu'); assert.equal(progress.hatId, 'none'); });
test('storage memberi default soundMuted false pada payload lama', () => { const storage = new MemoryStorage(); setStorage(storage); storage.setItem('arunika_mvp_progress_v1', JSON.stringify({ version: 1, playerNickname: 'Lama', questionProgress: {}, earnedRewards: [] })); assert.equal(loadProgress().soundMuted, false); });
test('storage menyimpan soundMuted true', () => { const storage = new MemoryStorage(); setStorage(storage); resetProgress(); const progress = loadProgress(); saveProgress({ ...progress, soundMuted: true }); assert.equal(loadProgress().soundMuted, true); });
test('game SFX mute dan fallback Node aman tanpa AudioContext', () => { setSfxMuted(true); assert.equal(isSfxMuted(), true); assert.doesNotThrow(() => playGameSfx('jump')); setSfxMuted(false); assert.equal(isSfxMuted(), false); assert.doesNotThrow(() => playGameSfx('chest_open')); });
test('storage menyaring nickname dan membatasi panjangnya', () => { const storage = new MemoryStorage(); setStorage(storage); storage.setItem('arunika_mvp_progress_v1', JSON.stringify({ version: 1, playerNickname: '  A<> B!  ', questionProgress: {}, earnedRewards: [] })); assert.equal(loadProgress().playerNickname, 'A B'); });
test('storage fallback aman saat JSON rusak', () => { const storage = new MemoryStorage(); setStorage(storage); storage.setItem('arunika_mvp_progress_v1', '{rusak'); resetProgress(); storage.setItem('arunika_mvp_progress_v1', '{rusak'); assert.equal(loadProgress().playerNickname, ''); });
test('storage fallback in-memory saat localStorage melempar error', () => { setStorage({ get length(): number { return 0; }, clear: () => undefined, getItem: () => { throw new Error('blocked'); }, key: () => null, removeItem: () => undefined, setItem: () => { throw new Error('blocked'); } }); resetProgress(); assert.equal(loadProgress().avatarId, 'kupu'); });
test('storage menghitung progres pulau subject dan hints', () => { const questions = [question('LW-1'), question('LW-2'), question('PE-1', 'PE')]; const progress: StoredProgress = { ...shopProgress(0), earnedRewards: ['Bintang'], questionProgress: { 'LW-1': { completed: true, solvedAfterAttempts: 0, hintsUsed: 2 }, 'LW-2': { completed: true, solvedAfterAttempts: 1, hintsUsed: 1 } } }; const overview = buildProgressOverview(questions, progress); assert.deepEqual([overview.completedQuestions, overview.totalQuestions, overview.completedIslands, overview.totalIslands, overview.hintsUsed], [2, 3, 1, 2, 3]); assert.equal(overview.subjectSummary[0]?.completed, 2); });

test('loader memuat 80 soal dari 6 pulau', () => { const data = loadArunikaData(); assert.equal(data.questions.length, 80); assert.equal(data.islandCount, 6); assert.equal(data.manifest.assets.length, 80); });
test('loader menormalisasi 13 variasi question_format', () => { const data = loadArunikaData(); const rawFormats = new Set(data.questions.map(({ item }) => item.question_format)); assert.equal(rawFormats.size, 13); for (const loaded of data.questions) assert.doesNotThrow(() => normalizeQuestionFormat(loaded.item.question_format)); });
test('loader menolak format tak dikenal', () => { assert.throws(() => normalizeQuestionFormat('format_tidak_dikenal'), /tidak didukung/); });

test('manifest PWA valid dan memiliki field instalasi wajib', () => {
  const manifest = JSON.parse(readFileSync(new URL('../public/manifest.webmanifest', import.meta.url), 'utf8')) as {
    name?: string;
    short_name?: string;
    display?: string;
    icons?: Array<{ src?: string; type?: string; sizes?: string; purpose?: string }>;
  };
  assert.equal(manifest.name, 'Kepulauan Arunika — Petualangan Belajar');
  assert.equal(manifest.short_name, 'Arunika');
  assert.equal(manifest.display, 'standalone');
  assert.deepEqual(manifest.icons, [{ src: '/favicon.svg', type: 'image/svg+xml', sizes: 'any', purpose: 'any maskable' }]);
});

test('service worker PWA memakai cache berversi dan lifecycle offline', () => {
  const serviceWorker = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');
  assert.match(serviceWorker, /const CACHE_NAME = 'arunika-pwa-v1';/);
  assert.match(serviceWorker, /addEventListener\('install'/);
  assert.match(serviceWorker, /addEventListener\('activate'/);
  assert.match(serviceWorker, /request\.mode === 'navigate'/);
  assert.match(serviceWorker, /startsWith\('\/assets\/'\)/);
});

test('layout mega map mendeteksi hub dan enam zona habitat', () => {
  assert.equal(detectCurrentZone(0, 0), 'HUB');
  assert.equal(detectCurrentZone(-42, -32), 'LW');
  assert.equal(detectCurrentZone(42, 32), 'KJ');
  assert.deepEqual(getZoneSpawn('PE'), [0, 51]);
});

test('layout memetakan seluruh 80 soal ke dalam batas mega map', () => {
  const ids = loadArunikaData().questions.map(({ item }) => item.question_id);
  assert.equal(ids.length, 80);
  for (const id of ids) {
    const position = getQuestionPositionById(id);
    assert.ok(position);
    assert.ok(Math.abs(position[0]) <= MEGA_MAP_BOUNDS && Math.abs(position[1]) <= MEGA_MAP_BOUNDS);
  }
});

test('gerak relatif kamera mempertahankan arah dunia saat yaw nol', () => { assert.deepEqual(computeCameraRelativeMove(0, -1, 0), { x: 0, z: -1 }); });
test('gerak relatif kamera memutar maju ke kiri saat yaw 90 derajat', () => { const move = computeCameraRelativeMove(0, -1, Math.PI / 2); assert.ok(Math.abs(move.x + 1) < 1e-10); assert.ok(Math.abs(move.z) < 1e-10); });

const shopProgress = (coins: number): StoredProgress => ({ version: 1, playerNickname: '', avatarId: 'cendrawasih', hatId: 'none', questionProgress: {}, earnedRewards: [], coins, ownedItems: [], equippedItems: [], dailyQuestState: { dateKey: '2026-12-16', progress: {}, claimedIds: [] }, soundMuted: false, visitedZones: [] });
test('shop membeli gear, mengurangi koin, dan langsung memakainya', () => { const result = buyShopItem(shopProgress(50), 'speed_boots'); assert.equal(result.success, true); assert.equal(result.progress.coins, 20); assert.deepEqual(result.progress.ownedItems, ['speed_boots']); assert.deepEqual(result.progress.equippedItems, ['speed_boots']); });
test('shop menolak pembelian saat saldo kurang tanpa mutasi', () => { const result = buyShopItem(shopProgress(29), 'speed_boots'); assert.equal(result.success, false); assert.equal(result.progress.coins, 29); assert.deepEqual(result.progress.ownedItems, []); });
test('shop menolak pembelian duplikat tanpa memotong koin kedua kali', () => { const first = buyShopItem(shopProgress(60), 'spring_boots'); const second = buyShopItem(first.progress, 'spring_boots'); assert.equal(second.success, false); assert.equal(second.progress.coins, 15); assert.deepEqual(second.progress.ownedItems, ['spring_boots']); });
test('shop toggle equip hanya bekerja untuk gear yang dimiliki', () => { const owned = buyShopItem(shopProgress(50), 'rainbow_cape').progress; const unequipped = toggleEquipItem(owned, 'rainbow_cape'); assert.deepEqual(unequipped.equippedItems, []); assert.deepEqual(toggleEquipItem(unequipped, 'rainbow_cape').equippedItems, ['rainbow_cape']); assert.deepEqual(toggleEquipItem(shopProgress(100), 'explorer_pack').equippedItems, []); });
test('shop membeli pet, mengurangi koin, dan langsung mengaktifkannya', () => { const result = buyShopItem(shopProgress(100), 'pet_butterfly'); assert.equal(result.success, true); assert.equal(result.progress.coins, 35); assert.deepEqual(result.progress.ownedItems, ['pet_butterfly']); assert.equal(getActivePetId(result.progress.equippedItems), 'pet_butterfly'); });
test('shop menjaga satu pet aktif tanpa melepas gear lain', () => { const gear = buyShopItem(shopProgress(100), 'speed_boots').progress; const firstPet = buyShopItem({ ...gear, coins: 100 }, 'pet_turtle').progress; const secondPet = buyShopItem({ ...firstPet, coins: 110 }, 'pet_cendrawasih').progress; assert.deepEqual(secondPet.equippedItems, ['speed_boots', 'pet_cendrawasih']); assert.deepEqual(secondPet.ownedItems, ['speed_boots', 'pet_turtle', 'pet_cendrawasih']); });
test('getActivePetId mengabaikan gear dan memilih pet pertama yang dipasang', () => { assert.equal(getActivePetId(['rainbow_cape', 'pet_turtle']), 'pet_turtle'); assert.equal(getActivePetId(['speed_boots', 'explorer_pack']), null); });
test('daily quests deterministik dan berganti target zona berdasarkan tanggal', () => { const first = getDailyQuestsForDate('2026-12-16'); assert.deepEqual(getDailyQuestsForDate('2026-12-16'), first); assert.notEqual(getDailyQuestsForDate('2026-12-17')[0]?.zoneCode, first[0]?.zoneCode); assert.equal(first.length, 3); });
test('recordDailyProgress menaikkan progres zona dan total, tetapi membatasi target', () => { const dateKey = '2026-12-16'; const quest = getDailyQuestsForDate(dateKey)[0]!; let state = { dateKey, progress: {}, claimedIds: [] }; state = recordDailyProgress(state, dateKey, { type: 'challenge_completed', zone: quest.zoneCode! }); state = recordDailyProgress(state, dateKey, { type: 'challenge_completed', zone: quest.zoneCode! }); state = recordDailyProgress(state, dateKey, { type: 'challenge_completed', zone: quest.zoneCode! }); assert.deepEqual(state.progress, { zone: 2, total: 3 }); });
test('recordDailyProgress menaikkan progres Peti Emas Misteri', () => { const state = recordDailyProgress({ dateKey: '2026-12-16', progress: {}, claimedIds: [] }, '2026-12-16', { type: 'golden_chest_opened' }); assert.equal(state.progress.chest, 1); });
test('claimDailyQuest menambah koin sekali dan menolak klaim ganda', () => { const dateKey = '2026-12-16'; const quest = getDailyQuestsForDate(dateKey)[1]!; const ready: StoredProgress = { ...shopProgress(10), dailyQuestState: { dateKey, progress: { total: quest.target }, claimedIds: [] } }; const first = claimDailyQuest(ready, dateKey, quest.id); const second = claimDailyQuest(first, dateKey, quest.id); assert.equal(first.coins, 40); assert.equal(second.coins, 40); assert.deepEqual(second.dailyQuestState.claimedIds, [quest.id]); });
test('storage memberi dailyQuestState default untuk payload lama', () => { const storage = new MemoryStorage(); setStorage(storage); storage.setItem('arunika_mvp_progress_v1', JSON.stringify({ version: 1, playerNickname: 'Lama', questionProgress: {}, earnedRewards: [] })); const progress = loadProgress(); assert.match(progress.dailyQuestState.dateKey, /^\d{4}-\d{2}-\d{2}$/); assert.deepEqual(progress.dailyQuestState.progress, {}); assert.deepEqual(progress.dailyQuestState.claimedIds, []); });
test('collection mengabaikan HUB dan mencegah duplikasi zona tanpa mutasi', () => { const original = shopProgress(0); const once = markZoneVisited(original, 'LW'); const duplicate = markZoneVisited(once, 'LW'); const hub = markZoneVisited(duplicate, 'HUB'); assert.deepEqual(original.visitedZones, []); assert.deepEqual(once.visitedZones, ['LW']); assert.deepEqual(hub.visitedZones, ['LW']); });
test('collection membuka satwa berdasarkan kunjungan dan lencana saat semua soal selesai', () => { const questions = [question('LW-1', 'LW'), question('LW-2', 'LW'), question('PE-1', 'PE')]; const progress: StoredProgress = { ...shopProgress(0), visitedZones: ['LW'], questionProgress: { 'LW-1': { completed: true, solvedAfterAttempts: 1, hintsUsed: 0 }, 'LW-2': { completed: true, solvedAfterAttempts: 1, hintsUsed: 0 } } }; const summary = buildCollectionSummary(questions, progress); assert.equal(summary.animals.find((animal) => animal.zone === 'LW')?.unlocked, true); assert.equal(summary.animals.find((animal) => animal.zone === 'PE')?.unlocked, false); assert.equal(summary.badges.find((badge) => badge.zone === 'LW')?.unlocked, true); assert.equal(summary.badges.find((badge) => badge.zone === 'PE')?.unlocked, false); assert.equal(summary.unlockedCount, 2); });
test('storage payload lama tanpa visitedZones mendapat default kosong', () => { const storage = new MemoryStorage(); setStorage(storage); storage.setItem('arunika_mvp_progress_v1', JSON.stringify({ version: 1, playerNickname: 'Lama', questionProgress: {}, earnedRewards: [] })); assert.deepEqual(loadProgress().visitedZones, []); });
test('companions membuka kupu sejak awal dan companion lain berdasarkan zona', () => { assert.equal(isCompanionUnlocked('kupu', []), true); assert.equal(isCompanionUnlocked('penyu', []), false); assert.equal(isCompanionUnlocked('penyu', ['TP']), true); assert.equal(isCompanionUnlocked('cendrawasih', ['HB']), true); assert.equal(isCompanionUnlocked('kucing', ['RA']), true); assert.equal(getCompanionUnlockHint('penyu'), 'Kunjungi Teluk Pola untuk membuka!'); });
test('companions mendeteksi unlock baru satu kali dan mengabaikan HUB', () => { assert.equal(getNewlyUnlockedCompanion([], 'HUB'), null); assert.equal(getNewlyUnlockedCompanion([], 'LW'), null); assert.equal(getNewlyUnlockedCompanion([], 'TP'), 'penyu'); assert.equal(getNewlyUnlockedCompanion(['TP'], 'TP'), null); assert.equal(getNewlyUnlockedCompanion(['TP'], 'HB'), 'cendrawasih'); });
test('storage menormalisasi ID avatar legacy dan mempertahankan pilihan valid', () => { const storage = new MemoryStorage(); setStorage(storage); storage.setItem('arunika_mvp_progress_v1', JSON.stringify({ version: 1, playerNickname: 'Lama', avatarId: 'kura-kura-laut', questionProgress: {}, earnedRewards: [] })); assert.equal(loadProgress().avatarId, 'penyu'); saveProgress({ ...loadProgress(), avatarId: 'kucing', visitedZones: ['RA'] }); assert.equal(loadProgress().avatarId, 'kucing'); });
test('computeFacingYaw menghadap depan saat maju dan berbalik saat mundur', () => { assert.equal(computeFacingYaw(0, -1), 0); assert.ok(Math.abs(Math.abs(computeFacingYaw(0, 1)) - Math.PI) < 1e-10); assert.ok(Math.abs(computeFacingYaw(1, 0) + Math.PI / 2) < 1e-10); assert.ok(Math.abs(computeFacingYaw(-1, 0) - Math.PI / 2) < 1e-10); });
test('isWalkableSurface mengizinkan pulau dan jembatan tetapi menolak laut terbuka', () => { assert.equal(isWalkableSurface(0, 6), true); assert.equal(isWalkableSurface(0, -25), true); assert.equal(isWalkableSurface(22, 0), false); assert.equal(isWalkableSurface(-22, 0), false); });
test('isBlockedByObstacle menahan tabrakan stan toko dan pohon tetapi mengizinkan area depan', () => { assert.equal(isBlockedByObstacle(0, -5), true); assert.equal(isBlockedByObstacle(0, -2.5), false); assert.equal(isBlockedByObstacle(-32, -32), true); });
test('resolveWorldMovement mencegah karakter berjalan ke laut atau menembus stan toko', () => { assert.deepEqual(resolveWorldMovement(13, 0, 16, 0), [13, 0]); assert.deepEqual(resolveWorldMovement(0, -2.5, 0, -4.5), [0, -2.5]); assert.deepEqual(resolveWorldMovement(0, 6, 0, 5), [0, 5]); });