import type { IslandCode } from './islandThemes.ts';

export type ZoneId = 'HUB' | IslandCode;
export type WorldPosition = [number, number];

export interface ZoneLayout {
  id: ZoneId;
  label: string;
  center: WorldPosition;
  radius: number;
  color: number;
  questionCount: number;
}

export const MEGA_MAP_BOUNDS = 68;
export const HUB_ID: ZoneId = 'HUB';

export function computeCameraRelativeMove(moveX: number, moveZ: number, cameraYaw: number): { x: number; z: number } {
  const cos = Math.cos(cameraYaw);
  const sin = Math.sin(cameraYaw);
  return { x: moveX * cos + moveZ * sin, z: -moveX * sin + moveZ * cos };
}

export const OPEN_WORLD_ZONES: Readonly<Record<ZoneId, ZoneLayout>> = {
  HUB: { id: 'HUB', label: 'Alun-Alun Utama · Hub Penjelajah', center: [0, 0], radius: 14, color: 0xf2c94c, questionCount: 0 },
  LW: { id: 'LW', label: 'Lembah Warna · Taman Kupu-kupu Pelangi', center: [-42, -32], radius: 12, color: 0xf28ba8, questionCount: 8 },
  TP: { id: 'TP', label: 'Teluk Pola · Teluk Kura-kura Laut', center: [0, -46], radius: 12, color: 0x719ee7, questionCount: 16 },
  HB: { id: 'HB', label: 'Hutan Bunyi · Suaka Burung Cendrawasih', center: [42, -32], radius: 12, color: 0xe58a4f, questionCount: 16 },
  RA: { id: 'RA', label: 'Rimba Air · Sungai Kucing Hutan', center: [-42, 32], radius: 12, color: 0x4dbbd3, questionCount: 16 },
  PE: { id: 'PE', label: 'Pulau Embun · Bukit Embun', center: [0, 46], radius: 12, color: 0xb9f0e7, questionCount: 16 },
  KJ: { id: 'KJ', label: 'Kampung Jembatan · Desa Jembatan Nusantara', center: [42, 32], radius: 12, color: 0xd85ca8, questionCount: 8 },
};

const ISLAND_CODES: ReadonlyArray<IslandCode> = ['LW', 'TP', 'HB', 'RA', 'PE', 'KJ'];

export function getZoneLayout(zone: ZoneId): ZoneLayout {
  return OPEN_WORLD_ZONES[zone];
}

export function getZoneSpawn(zone: ZoneId): WorldPosition {
  const [x, z] = getZoneLayout(zone).center;
  return [x, z + (zone === 'HUB' ? 6 : 5)];
}

export function detectCurrentZone(x: number, z: number): ZoneId {
  for (const zone of ISLAND_CODES) {
    const layout = getZoneLayout(zone);
    const dx = x - layout.center[0];
    const dz = z - layout.center[1];
    if (Math.hypot(dx, dz) <= layout.radius) return zone;
  }
  const hub = getZoneLayout(HUB_ID);
  return Math.hypot(x - hub.center[0], z - hub.center[1]) <= hub.radius ? HUB_ID : HUB_ID;
}

export function getQuestionWorldPosition(zone: IslandCode, index: number, total: number): WorldPosition {
  const layout = getZoneLayout(zone);
  const safeTotal = Math.max(total, 1);
  const angle = -Math.PI / 2 + (index / safeTotal) * Math.PI * 2;
  const radius = Math.min(layout.radius - 2, 4 + (index % 3) * 1.5);
  return [layout.center[0] + Math.cos(angle) * radius, layout.center[1] + Math.sin(angle) * radius];
}

export function getQuestionPositionById(questionId: string): WorldPosition | null {
  const parts = questionId.split('-');
  const code = parts[3] as IslandCode | undefined;
  const number = Number(parts[4]);
  if (!code || !ISLAND_CODES.includes(code) || !Number.isInteger(number) || number < 1) return null;
  const index = number - 1;
  const total = getZoneLayout(code).questionCount;
  return index < total ? getQuestionWorldPosition(code, index, total) : null;
}
