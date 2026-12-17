import type { LoadedQuestion } from '../data/types.ts';
import { SHOP_ITEM_IDS, type ShopItemId } from './shop.ts';
import { createDailyQuestState, getLocalDateKey, type DailyQuestState } from './dailyQuests.ts';
import type { IslandCode } from '../world/islandThemes.ts';

export const PROGRESS_STORAGE_KEY = 'arunika_mvp_progress_v1';

export type AvatarId = 'cendrawasih' | 'penyu' | 'kupu' | 'kucing';
export type HatId = 'none' | 'explorer' | 'crown' | 'flower';

export interface ExplorerHat { id: HatId; label: string; icon: string; description: string; }
export const EXPLORER_HATS: ReadonlyArray<ExplorerHat> = [
  { id: 'none', label: 'Tanpa topi', icon: '🙂', description: 'Gaya sederhana' },
  { id: 'explorer', label: 'Topi penjelajah', icon: '🧢', description: 'Siap mencari petunjuk' },
  { id: 'crown', label: 'Mahkota bintang', icon: '👑', description: 'Untuk penjelajah hebat' },
  { id: 'flower', label: 'Bunga ceria', icon: '🌼', description: 'Mekar penuh semangat' },
];
export const DEFAULT_HAT_ID: HatId = 'none';

export interface ExplorerAvatar {
  id: AvatarId;
  label: string;
  icon: string;
  description: string;
}

export const EXPLORER_AVATARS: ReadonlyArray<ExplorerAvatar> = [
  { id: 'cendrawasih', label: 'Burung Cendrawasih', icon: '🪶', description: 'Penjelajah langit yang ceria' },
  { id: 'penyu', label: 'Kura-kura Laut', icon: '🐢', description: 'Tenang dan tekun menjelajah' },
  { id: 'kupu', label: 'Kupu-kupu Pelangi', icon: '🦋', description: 'Penuh warna dan rasa ingin tahu' },
  { id: 'kucing', label: 'Kucing Hutan', icon: '🐈', description: 'Berani mengamati sekitar' },
];

export const DEFAULT_AVATAR_ID: AvatarId = 'kupu';

export interface QuestionProgress {
  completed: boolean;
  solvedAfterAttempts: number | null;
  hintsUsed: number;
}

export interface StoredProgress {
  version: 1;
  playerNickname: string;
  avatarId: AvatarId;
  hatId: HatId;
  questionProgress: Record<string, QuestionProgress>;
  earnedRewards: string[];
  coins: number;
  ownedItems: ShopItemId[];
  equippedItems: ShopItemId[];
  dailyQuestState: DailyQuestState;
  soundMuted: boolean;
  visitedZones: IslandCode[];
}

const blankProgress = (): StoredProgress => ({ version: 1, playerNickname: '', avatarId: DEFAULT_AVATAR_ID, hatId: DEFAULT_HAT_ID, questionProgress: {}, earnedRewards: [], coins: 0, ownedItems: [], equippedItems: [], dailyQuestState: createDailyQuestState(getLocalDateKey()), soundMuted: false, visitedZones: [] });
let memoryProgress = blankProgress();
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
const LEGACY_AVATAR_IDS: Readonly<Record<string, AvatarId>> = {
  'cendrawasih': 'cendrawasih',
  'kura-kura-laut': 'penyu',
  'kupu-kupu-pelangi': 'kupu',
  'kucing-hutan': 'kucing',
};
const normalizeAvatarId = (value: unknown): AvatarId | null => typeof value === 'string' ? LEGACY_AVATAR_IDS[value] ?? (EXPLORER_AVATARS.some((avatar) => avatar.id === value) ? value as AvatarId : null) : null;
const isHatId = (value: unknown): value is HatId => EXPLORER_HATS.some((hat) => hat.id === value);
const isShopItemId = (value: unknown): value is ShopItemId => typeof value === 'string' && SHOP_ITEM_IDS.has(value as ShopItemId);
const isIslandCode = (value: unknown): value is IslandCode => ['LW', 'TP', 'RA', 'PE', 'HB', 'KJ'].includes(value as IslandCode);
const safeNickname = (value: string): string => value.replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 24);

const parseProgress = (value: unknown): StoredProgress => {
  if (!isRecord(value) || value.version !== 1 || !isRecord(value.questionProgress) || !Array.isArray(value.earnedRewards)) return blankProgress();
  const questionProgress: Record<string, QuestionProgress> = {};
  for (const [questionId, raw] of Object.entries(value.questionProgress)) {
    if (!isRecord(raw) || typeof raw.completed !== 'boolean' || (raw.solvedAfterAttempts !== null && typeof raw.solvedAfterAttempts !== 'number') || typeof raw.hintsUsed !== 'number') continue;
    questionProgress[questionId] = { completed: raw.completed, solvedAfterAttempts: raw.solvedAfterAttempts, hintsUsed: Math.max(0, Math.floor(raw.hintsUsed)) };
  }
  const ownedItems = Array.isArray(value.ownedItems) ? value.ownedItems.filter(isShopItemId) : [];
  const equippedItems = Array.isArray(value.equippedItems) ? value.equippedItems.filter((item, index, items): item is ShopItemId => isShopItemId(item) && ownedItems.includes(item) && items.indexOf(item) === index) : [];
  const rawDaily = isRecord(value.dailyQuestState) ? value.dailyQuestState : {};
  const dailyQuestState: DailyQuestState = { dateKey: typeof rawDaily.dateKey === 'string' ? rawDaily.dateKey : getLocalDateKey(), progress: isRecord(rawDaily.progress) ? Object.fromEntries(Object.entries(rawDaily.progress).filter(([, item]) => typeof item === 'number' && Number.isFinite(item)).map(([key, item]) => [key, Math.max(0, Math.floor(item as number))])) : {}, claimedIds: Array.isArray(rawDaily.claimedIds) ? rawDaily.claimedIds.filter((id): id is string => typeof id === 'string').slice(0, 20) : [] };
  return { version: 1, playerNickname: typeof value.playerNickname === 'string' ? safeNickname(value.playerNickname) : '', avatarId: normalizeAvatarId(value.avatarId) ?? DEFAULT_AVATAR_ID, hatId: isHatId(value.hatId) ? value.hatId : DEFAULT_HAT_ID, questionProgress, earnedRewards: value.earnedRewards.filter((reward): reward is string => typeof reward === 'string').slice(0, 200), coins: typeof value.coins === 'number' && Number.isFinite(value.coins) ? Math.max(0, Math.floor(value.coins)) : 0, ownedItems: [...new Set(ownedItems)], equippedItems, dailyQuestState, soundMuted: value.soundMuted === true, visitedZones: Array.isArray(value.visitedZones) ? [...new Set(value.visitedZones.filter(isIslandCode))] : [] };
};

export function loadProgress(): StoredProgress {
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (raw) memoryProgress = parseProgress(JSON.parse(raw) as unknown);
  } catch (error) {
    console.warn('Progres lokal tidak tersedia; memakai penyimpanan sementara.', error);
  }
  return { ...memoryProgress, questionProgress: { ...memoryProgress.questionProgress }, earnedRewards: [...memoryProgress.earnedRewards], ownedItems: [...memoryProgress.ownedItems], equippedItems: [...memoryProgress.equippedItems], dailyQuestState: { ...memoryProgress.dailyQuestState, progress: { ...memoryProgress.dailyQuestState.progress }, claimedIds: [...memoryProgress.dailyQuestState.claimedIds] }, visitedZones: [...memoryProgress.visitedZones] };
}

export function saveProgress(progress: StoredProgress): void {
  memoryProgress = parseProgress(progress);
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(memoryProgress));
  } catch (error) {
    console.warn('Progres tidak dapat disimpan ke localStorage; data tetap sementara.', error);
  }
}

export function resetProgress(): void {
  memoryProgress = blankProgress();
  try {
    window.localStorage.removeItem(PROGRESS_STORAGE_KEY);
  } catch (error) {
    console.warn('localStorage tidak dapat dihapus; progres sementara sudah direset.', error);
  }
}

export interface ProgressOverview {
  completedQuestions: number;
  totalQuestions: number;
  completedIslands: number;
  totalIslands: number;
  subjectSummary: Array<{ subject: string; completed: number; total: number; hints: number }>;
  hintsUsed: number;
  rewards: string[];
}

export function buildProgressOverview(questions: LoadedQuestion[], progress: StoredProgress): ProgressOverview {
  const islands = new Map<string, { completed: number; total: number }>();
  const subjects = new Map<string, { completed: number; total: number; hints: number }>();
  for (const question of questions) {
    const saved = progress.questionProgress[question.item.question_id] ?? { completed: false, solvedAfterAttempts: null, hintsUsed: 0 };
    const island = islands.get(question.islandCode) ?? { completed: 0, total: 0 };
    island.total += 1;
    if (saved.completed) island.completed += 1;
    islands.set(question.islandCode, island);
    const subject = subjects.get(question.item.subject) ?? { completed: 0, total: 0, hints: 0 };
    subject.total += 1;
    subject.completed += saved.completed ? 1 : 0;
    subject.hints += saved.hintsUsed;
    subjects.set(question.item.subject, subject);
  }
  return {
    completedQuestions: questions.filter((question) => progress.questionProgress[question.item.question_id]?.completed).length,
    totalQuestions: questions.length,
    completedIslands: [...islands.values()].filter((item) => item.completed === item.total).length,
    totalIslands: islands.size,
    subjectSummary: [...subjects.entries()].map(([subject, summary]) => ({ subject, ...summary })),
    hintsUsed: questions.reduce((total, question) => total + (progress.questionProgress[question.item.question_id]?.hintsUsed ?? 0), 0),
    rewards: [...progress.earnedRewards],
  };
}