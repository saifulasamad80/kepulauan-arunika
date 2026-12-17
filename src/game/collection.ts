import type { LoadedQuestion } from '../data/types.ts';
import { ISLAND_GUARDIANS } from './guardians.ts';
import type { StoredProgress } from './storage.ts';
import type { IslandCode } from '../world/islandThemes.ts';

export type CollectionZone = IslandCode | 'HUB';

export interface HabitatSticker {
  zone: IslandCode;
  name: string;
  icon: string;
  funFact: string;
  unlockHint: string;
}

export interface GuardianBadge {
  zone: IslandCode;
  guardianName: string;
  badge: string;
  icon: string;
}

export interface CollectionSummary {
  animals: Array<HabitatSticker & { unlocked: boolean }>;
  badges: Array<GuardianBadge & { completed: number; total: number; unlocked: boolean }>;
  unlockedCount: number;
  totalCount: 12;
}

const ZONE_NAMES: Record<IslandCode, string> = { LW: 'Lembah Warna', TP: 'Teluk Pola', HB: 'Hutan Bunyi', RA: 'Rimba Air', PE: 'Pulau Embun', KJ: 'Kampung Jembatan' };

export const HABITAT_STICKERS: ReadonlyArray<HabitatSticker> = [
  { zone: 'LW', name: 'Kupu-kupu Pelangi', icon: '🦋', funFact: 'Kupu-kupu membantu bunga tumbuh dengan membawa serbuk sari saat hinggap.', unlockHint: 'Kunjungi Lembah Warna untuk membuka!' },
  { zone: 'TP', name: 'Kura-kura Laut', icon: '🐢', funFact: 'Kura-kura laut berenang jauh dan kembali ke pantai untuk bertelur.', unlockHint: 'Kunjungi Teluk Pola untuk membuka!' },
  { zone: 'HB', name: 'Burung Cendrawasih', icon: '🪶', funFact: 'Burung cendrawasih memiliki bulu indah yang membantu mereka menarik perhatian.', unlockHint: 'Kunjungi Hutan Bunyi untuk membuka!' },
  { zone: 'RA', name: 'Kucing Hutan', icon: '🐈', funFact: 'Kucing hutan memakai pendengaran tajam untuk mengamati lingkungan sekitarnya.', unlockHint: 'Kunjungi Rimba Air untuk membuka!' },
  { zone: 'PE', name: 'Kunang-kunang Embun', icon: '✨', funFact: 'Kunang-kunang dapat bercahaya karena reaksi khusus di dalam tubuhnya.', unlockHint: 'Kunjungi Pulau Embun untuk membuka!' },
  { zone: 'KJ', name: 'Burung Jembatan', icon: '🐦', funFact: 'Burung kecil membantu menyebarkan biji saat berpindah dari satu tempat ke tempat lain.', unlockHint: 'Kunjungi Kampung Jembatan untuk membuka!' },
];

export const GUARDIAN_BADGES: ReadonlyArray<GuardianBadge> = (Object.keys(ISLAND_GUARDIANS) as IslandCode[]).map((zone) => ({ zone, guardianName: ISLAND_GUARDIANS[zone]!.name, badge: ISLAND_GUARDIANS[zone]!.victoryBadge, icon: ISLAND_GUARDIANS[zone]!.icon }));

export function markZoneVisited(progress: StoredProgress, zone: CollectionZone): StoredProgress {
  const visitedZones = progress.visitedZones ?? [];
  if (zone === 'HUB' || visitedZones.includes(zone)) return { ...progress, visitedZones: [...visitedZones] };
  return { ...progress, visitedZones: [...visitedZones, zone] };
}

export function buildCollectionSummary(questions: ReadonlyArray<LoadedQuestion>, progress: StoredProgress): CollectionSummary {
  const visitedZones = progress.visitedZones ?? [];
  const animals = HABITAT_STICKERS.map((sticker) => ({ ...sticker, unlocked: visitedZones.includes(sticker.zone) }));
  const badges = GUARDIAN_BADGES.map((badge) => { const islandQuestions = questions.filter((question) => question.islandCode === badge.zone); const completed = islandQuestions.filter((question) => progress.questionProgress[question.item.question_id]?.completed).length; return { ...badge, completed, total: islandQuestions.length, unlocked: islandQuestions.length > 0 && completed === islandQuestions.length }; });
  return { animals, badges, unlockedCount: animals.filter((item) => item.unlocked).length + badges.filter((item) => item.unlocked).length, totalCount: 12 };
}

export function getZoneName(zone: IslandCode): string { return ZONE_NAMES[zone]; }