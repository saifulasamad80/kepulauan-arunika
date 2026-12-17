import type { StoredProgress } from './storage.ts';

export type PetItemId = 'pet_butterfly' | 'pet_turtle' | 'pet_cendrawasih';
export type ShopItemId = 'speed_boots' | 'spring_boots' | 'quest_beacon' | 'rainbow_cape' | 'explorer_pack' | PetItemId;
export interface ShopItem { id: ShopItemId; name: string; icon: string; price: number; description: string; category: 'gear' | 'pet'; }
export const SHOP_ITEMS: ReadonlyArray<ShopItem> = [
  { id: 'speed_boots', name: 'Sepatu Lari Cepat', icon: '👟', price: 30, description: 'Gerak karakter 3D menjadi 1,5× lebih cepat.', category: 'gear' },
  { id: 'spring_boots', name: 'Sepatu Lompat Tinggi', icon: '🥾', price: 45, description: 'Lompatan karakter 3D menjadi 1,45× lebih tinggi.', category: 'gear' },
  { id: 'quest_beacon', name: 'Lentera Pemandu', icon: '🧭', price: 35, description: 'Panah bercahaya menunjuk tantangan terdekat yang belum selesai.', category: 'gear' },
  { id: 'rainbow_cape', name: 'Jubah Pelangi', icon: '🦸', price: 50, description: 'Jubah warna-warni terpasang di punggung karakter 3D.', category: 'gear' },
  { id: 'explorer_pack', name: 'Ransel Petualang', icon: '🎒', price: 40, description: 'Ransel petualang terpasang di punggung karakter 3D.', category: 'gear' },
  { id: 'pet_butterfly', name: 'Mini Kupu-kupu Pelangi', icon: '🦋', price: 65, description: 'Pet 3D mengepak lembut di dekat bahu karakter.', category: 'pet' },
  { id: 'pet_turtle', name: 'Mini Kura-kura Laut', icon: '🐢', price: 80, description: 'Pet 3D ramah berjalan melayang di belakang karakter.', category: 'pet' },
  { id: 'pet_cendrawasih', name: 'Mini Burung Cendrawasih', icon: '🪶', price: 110, description: 'Pet 3D emas-biru terbang mengiringi karakter.', category: 'pet' },
];
export const SHOP_ITEM_IDS: ReadonlySet<ShopItemId> = new Set(SHOP_ITEMS.map((item) => item.id));
export const PET_ITEM_IDS: ReadonlySet<PetItemId> = new Set(['pet_butterfly', 'pet_turtle', 'pet_cendrawasih']);
const isPetItemId = (itemId: ShopItemId): itemId is PetItemId => PET_ITEM_IDS.has(itemId as PetItemId);
export function getActivePetId(equippedItems: Iterable<ShopItemId>): PetItemId | null { return [...equippedItems].find(isPetItemId) ?? null; }

export interface ShopPurchaseResult { progress: StoredProgress; success: boolean; message: string; }
const copyProgress = (progress: StoredProgress, patch: Partial<StoredProgress>): StoredProgress => ({ ...progress, ...patch, ownedItems: [...(patch.ownedItems ?? progress.ownedItems)], equippedItems: [...(patch.equippedItems ?? progress.equippedItems)] });

export function getShopItem(itemId: ShopItemId): ShopItem { return SHOP_ITEMS.find((item) => item.id === itemId) ?? SHOP_ITEMS[0]!; }
export function buyShopItem(progress: StoredProgress, itemId: ShopItemId): ShopPurchaseResult {
  const item = getShopItem(itemId);
  if (progress.ownedItems.includes(itemId)) return { progress: copyProgress(progress, {}), success: false, message: `${item.name} sudah dimiliki.` };
  if (progress.coins < item.price) return { progress: copyProgress(progress, {}), success: false, message: `Butuh ${item.price - progress.coins} Koin Bintang lagi.` };
  const ownedItems = [...progress.ownedItems, itemId];
  const equippedItems = isPetItemId(itemId) ? [...progress.equippedItems.filter((equipped) => !isPetItemId(equipped)), itemId] : [...progress.equippedItems, itemId];
  return { progress: copyProgress(progress, { coins: progress.coins - item.price, ownedItems, equippedItems }), success: true, message: `${item.name} berhasil dibeli dan dipakai.` };
}
export function toggleEquipItem(progress: StoredProgress, itemId: ShopItemId): StoredProgress {
  if (!progress.ownedItems.includes(itemId)) return copyProgress(progress, {});
  const equippedItems = progress.equippedItems.includes(itemId)
    ? progress.equippedItems.filter((id) => id !== itemId)
    : isPetItemId(itemId)
      ? [...progress.equippedItems.filter((id) => !isPetItemId(id)), itemId]
      : [...progress.equippedItems, itemId];
  return copyProgress(progress, { equippedItems });
}