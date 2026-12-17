import type { StoredProgress } from './storage.ts';

export type DailyProgressEvent =
  | { type: 'challenge_completed'; zone: string; questionId?: string }
  | { type: 'golden_chest_opened' };

export interface DailyQuest {
  id: string;
  title: string;
  description: string;
  progressKey: string;
  target: number;
  rewardCoins: number;
  zoneCode?: string;
}

export interface DailyQuestState {
  dateKey: string;
  progress: Record<string, number>;
  claimedIds: string[];
}

const HABITAT_ZONES = ['LW', 'TP', 'HB', 'RA', 'PE', 'KJ'] as const;
const zoneNames: Record<string, string> = { LW: 'Lembah Warna', TP: 'Teluk Pola', HB: 'Hutan Bunyi', RA: 'Rimba Air', PE: 'Pulau Embun', KJ: 'Kampung Jembatan' };

export function getLocalDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function dateHash(dateKey: string): number {
  return [...dateKey].reduce((hash, character) => (hash * 31 + character.charCodeAt(0)) >>> 0, 7);
}

export function getDailyQuestsForDate(dateKey: string): DailyQuest[] {
  const zone = HABITAT_ZONES[dateHash(dateKey) % HABITAT_ZONES.length];
  return [
    { id: `daily-zone-${dateKey}-${zone}`, title: `Jelajah ${zoneNames[zone]}`, description: `Selesaikan 2 tantangan di ${zoneNames[zone]}.`, progressKey: 'zone', target: 2, rewardCoins: 25, zoneCode: zone },
    { id: `daily-total-${dateKey}`, title: 'Langkah Penjelajah', description: 'Selesaikan 3 tantangan di zona mana pun.', progressKey: 'total', target: 3, rewardCoins: 30 },
    { id: `daily-chest-${dateKey}`, title: 'Pemburu Cahaya Emas', description: 'Temukan dan buka 1 Peti Emas Misteri.', progressKey: 'chest', target: 1, rewardCoins: 40 },
  ];
}

export function createDailyQuestState(dateKey: string): DailyQuestState {
  return { dateKey, progress: {}, claimedIds: [] };
}

function stateForDate(state: DailyQuestState, dateKey: string): DailyQuestState {
  return state.dateKey === dateKey ? { dateKey, progress: { ...state.progress }, claimedIds: [...state.claimedIds] } : createDailyQuestState(dateKey);
}

export function recordDailyProgress(state: DailyQuestState, dateKey: string, event: DailyProgressEvent): DailyQuestState {
  const next = stateForDate(state, dateKey);
  const quests = getDailyQuestsForDate(dateKey);
  const increment = (progressKey: string, target: number): void => { const current = next.progress[progressKey] ?? 0; next.progress[progressKey] = Math.min(target, current + 1); };
  if (event.type === 'golden_chest_opened') increment('chest', quests[2]!.target);
  if (event.type === 'challenge_completed') {
    increment('total', quests[1]!.target);
    if (event.zone === quests[0]!.zoneCode) increment('zone', quests[0]!.target);
  }
  return next;
}

export function claimDailyQuest(progress: StoredProgress, dateKey: string, questId: string): StoredProgress {
  const dailyQuestState = stateForDate(progress.dailyQuestState, dateKey);
  const quest = getDailyQuestsForDate(dateKey).find((item) => item.id === questId);
  if (!quest || dailyQuestState.claimedIds.includes(questId) || (dailyQuestState.progress[quest.progressKey] ?? 0) < quest.target) return { ...progress, dailyQuestState, ownedItems: [...progress.ownedItems], equippedItems: [...progress.equippedItems] };
  return { ...progress, coins: progress.coins + quest.rewardCoins, dailyQuestState: { ...dailyQuestState, claimedIds: [...dailyQuestState.claimedIds, questId] }, ownedItems: [...progress.ownedItems], equippedItems: [...progress.equippedItems] };
}