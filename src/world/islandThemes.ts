export type IslandCode = 'LW' | 'TP' | 'RA' | 'PE' | 'HB' | 'KJ';

export interface IslandTheme {
  code: IslandCode;
  name: string;
  sky: number;
  ocean: number;
  soil: number;
  grass: number;
  path: number;
  accent: number;
  guardianBody: number;
  guardianAccessory: number;
  decor: 'flowers' | 'lanterns' | 'water' | 'dew' | 'drums' | 'bridges';
  bounds: { x: number; z: number };
}

export const ISLAND_THEMES: Record<IslandCode, IslandTheme> = {
  LW: { code: 'LW', name: 'Lembah Warna', sky: 0xbce7fd, ocean: 0x42b8d6, soil: 0x9b704d, grass: 0x79c95f, path: 0xe8c879, accent: 0xf28ba8, guardianBody: 0xf28ba8, guardianAccessory: 0xf3d35c, decor: 'flowers', bounds: { x: 8, z: 6 } },
  TP: { code: 'TP', name: 'Teluk Pola', sky: 0xaee4f4, ocean: 0x6bcbe8, soil: 0xd6ae70, grass: 0x9bcf79, path: 0xf0d39b, accent: 0x719ee7, guardianBody: 0x719ee7, guardianAccessory: 0xf2c94c, decor: 'lanterns', bounds: { x: 11, z: 9 } },
  RA: { code: 'RA', name: 'Rimba Air', sky: 0xa8dbbd, ocean: 0x3cadd0, soil: 0x78583f, grass: 0x3f9b58, path: 0x8bbf86, accent: 0x4dbbd3, guardianBody: 0x4dbbd3, guardianAccessory: 0x3f9b58, decor: 'water', bounds: { x: 11, z: 9 } },
  PE: { code: 'PE', name: 'Pulau Embun', sky: 0xcfe9e8, ocean: 0x75c8cf, soil: 0x71886e, grass: 0x8bcaa4, path: 0xb8dfc8, accent: 0xb9f0e7, guardianBody: 0x72bcae, guardianAccessory: 0xb9f0e7, decor: 'dew', bounds: { x: 11, z: 9 } },
  HB: { code: 'HB', name: 'Hutan Bunyi', sky: 0xf0d5ad, ocean: 0x4aa8b3, soil: 0x684b3b, grass: 0x6aa65b, path: 0xc8945b, accent: 0xe58a4f, guardianBody: 0xe58a4f, guardianAccessory: 0xf2c94c, decor: 'drums', bounds: { x: 11, z: 9 } },
  KJ: { code: 'KJ', name: 'Kampung Jembatan', sky: 0xb5ddf2, ocean: 0x55b7d0, soil: 0x8b684d, grass: 0x83bf68, path: 0xc98d52, accent: 0xd85ca8, guardianBody: 0xd85ca8, guardianAccessory: 0x7b91e8, decor: 'bridges', bounds: { x: 9, z: 7 } },
};

export function getIslandTheme(code: string): IslandTheme {
  return ISLAND_THEMES[code as IslandCode] ?? ISLAND_THEMES.LW;
}