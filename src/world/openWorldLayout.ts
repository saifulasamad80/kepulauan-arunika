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
export const HERO_COLLISION_RADIUS = 0.55;

export interface BridgeSegment {
  from: ZoneId;
  to: ZoneId;
  color: number;
}

export interface ObstacleCollider {
  kind: 'circle' | 'box';
  x: number;
  z: number;
  radius?: number;
  halfW?: number;
  halfD?: number;
}

export function computeCameraRelativeMove(moveX: number, moveZ: number, cameraYaw: number): { x: number; z: number } {
  const cos = Math.cos(cameraYaw);
  const sin = Math.sin(cameraYaw);
  return { x: moveX * cos + moveZ * sin, z: -moveX * sin + moveZ * cos };
}

export function computeFacingYaw(moveX: number, moveZ: number): number {
  return Math.atan2(-moveX, -moveZ) || 0;
}

export function lerpAngle(current: number, target: number, factor: number): number {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * factor;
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

export const OPEN_WORLD_BRIDGES: ReadonlyArray<BridgeSegment> = [
  { from: 'HUB', to: 'LW', color: 0xf28ba8 },
  { from: 'HUB', to: 'TP', color: 0x719ee7 },
  { from: 'HUB', to: 'HB', color: 0xe58a4f },
  { from: 'HUB', to: 'RA', color: 0x4dbbd3 },
  { from: 'HUB', to: 'PE', color: 0xb9f0e7 },
  { from: 'HUB', to: 'KJ', color: 0xd85ca8 },
  { from: 'LW', to: 'TP', color: 0xf2c94c },
  { from: 'TP', to: 'HB', color: 0x7b91e8 },
  { from: 'RA', to: 'PE', color: 0x75d5c5 },
  { from: 'PE', to: 'KJ', color: 0xd85ca8 },
];

export const STATIC_WORLD_OBSTACLES: ReadonlyArray<ObstacleCollider> = [
  { kind: 'box', x: 0, z: -5, halfW: 2.5, halfD: 1.5 },
  ...ISLAND_CODES.map((zone): ObstacleCollider => {
    const layout = OPEN_WORLD_ZONES[zone];
    return { kind: 'circle', x: layout.center[0] + layout.radius - 2, z: layout.center[1], radius: 0.65 };
  }),
];

function distanceToSegment(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const abx = bx - ax;
  const abz = bz - az;
  const lenSq = abx * abx + abz * abz;
  const t = lenSq > 0 ? Math.max(0, Math.min(1, ((px - ax) * abx + (pz - az) * abz) / lenSq)) : 0;
  return Math.hypot(px - (ax + t * abx), pz - (az + t * abz));
}

export function isWalkableSurface(x: number, z: number): boolean {
  if (Math.abs(x) > MEGA_MAP_BOUNDS || Math.abs(z) > MEGA_MAP_BOUNDS) return false;
  for (const zone of Object.values(OPEN_WORLD_ZONES)) {
    if (Math.hypot(x - zone.center[0], z - zone.center[1]) <= zone.radius - HERO_COLLISION_RADIUS) return true;
  }
  for (const bridge of OPEN_WORLD_BRIDGES) {
    const from = OPEN_WORLD_ZONES[bridge.from].center;
    const to = OPEN_WORLD_ZONES[bridge.to].center;
    if (distanceToSegment(x, z, from[0], from[1], to[0], to[1]) <= 1.6 - HERO_COLLISION_RADIUS * 0.6) return true;
  }
  return false;
}

export function isBlockedByObstacle(x: number, z: number, extraObstacles: ReadonlyArray<ObstacleCollider> = []): boolean {
  const check = (obstacle: ObstacleCollider): boolean => {
    if (obstacle.kind === 'box') {
      const hw = (obstacle.halfW ?? 0.5) + HERO_COLLISION_RADIUS;
      const hd = (obstacle.halfD ?? 0.5) + HERO_COLLISION_RADIUS;
      return Math.abs(x - obstacle.x) < hw && Math.abs(z - obstacle.z) < hd;
    }
    return Math.hypot(x - obstacle.x, z - obstacle.z) < (obstacle.radius ?? 0.5) + HERO_COLLISION_RADIUS;
  };
  return STATIC_WORLD_OBSTACLES.some(check) || extraObstacles.some(check);
}

export function resolveWorldMovement(
  curX: number,
  curZ: number,
  nextX: number,
  nextZ: number,
  extraObstacles: ReadonlyArray<ObstacleCollider> = [],
): [number, number] {
  const allowed = (x: number, z: number): boolean => isWalkableSurface(x, z) && !isBlockedByObstacle(x, z, extraObstacles);
  if (allowed(nextX, nextZ)) return [nextX, nextZ];
  if (allowed(nextX, curZ)) return [nextX, curZ];
  if (allowed(curX, nextZ)) return [curX, nextZ];
  return [curX, curZ];
}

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
