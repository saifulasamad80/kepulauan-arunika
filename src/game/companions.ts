import type { IslandCode } from '../world/islandThemes.ts';
import type { ZoneId } from '../world/openWorldLayout.ts';
import type { AvatarId } from './storage.ts';

export const COMPANION_UNLOCK_ZONES: Readonly<Record<AvatarId, IslandCode | null>> = {
  kupu: null,
  penyu: 'TP',
  cendrawasih: 'HB',
  kucing: 'RA',
};

const COMPANION_HINTS: Readonly<Record<AvatarId, string>> = {
  kupu: 'Teman pemula sudah terbuka sejak awal!',
  penyu: 'Kunjungi Teluk Pola untuk membuka!',
  cendrawasih: 'Kunjungi Hutan Bunyi untuk membuka!',
  kucing: 'Kunjungi Rimba Air untuk membuka!',
};

const ZONE_COMPANIONS: Readonly<Partial<Record<IslandCode, AvatarId>>> = {
  TP: 'penyu',
  HB: 'cendrawasih',
  RA: 'kucing',
};

export function isCompanionUnlocked(
  avatarId: AvatarId,
  visitedZones: ReadonlyArray<IslandCode>,
  currentAvatarId?: AvatarId,
): boolean {
  if (avatarId === 'kupu' || avatarId === currentAvatarId) return true;
  const unlockZone = COMPANION_UNLOCK_ZONES[avatarId];
  return unlockZone !== null && visitedZones.includes(unlockZone);
}

export function getCompanionUnlockHint(avatarId: AvatarId): string {
  return COMPANION_HINTS[avatarId];
}

export function getNewlyUnlockedCompanion(
  previousVisited: ReadonlyArray<IslandCode>,
  nextZone: ZoneId,
): AvatarId | null {
  if (nextZone === 'HUB' || previousVisited.includes(nextZone)) return null;
  return ZONE_COMPANIONS[nextZone] ?? null;
}