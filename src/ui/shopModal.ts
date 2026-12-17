import { SHOP_ITEMS, type ShopItemId, type ShopPurchaseResult } from '../game/shop.ts';
import type { StoredProgress } from '../game/storage.ts';

export interface ShopModalActions {
  buy(itemId: ShopItemId): ShopPurchaseResult;
  toggleEquip(itemId: ShopItemId): StoredProgress;
}

export interface ShopModal {
  open(progress: StoredProgress): void;
  dispose(): void;
}

const escapeHtml = (value: string): string => value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character] ?? character));

export function mountShopModal(host: HTMLElement, actions: ShopModalActions): ShopModal {
  const dialog = document.createElement('dialog');
  dialog.className = 'shop-modal';
  dialog.setAttribute('aria-labelledby', 'shop-modal-title');
  host.append(dialog);
  let progress: StoredProgress;
  let message = '';
  const render = (): void => {
    const owned = new Set(progress.ownedItems);
    const equipped = new Set(progress.equippedItems);
    const renderItem = (item: (typeof SHOP_ITEMS)[number]): string => { const isOwned = owned.has(item.id); const isEquipped = equipped.has(item.id); const canBuy = progress.coins >= item.price; const action = isOwned ? `<button class="button ${isEquipped ? 'button-primary' : 'button-secondary'}" type="button" data-shop-equip="${item.id}">${isEquipped ? 'Dipakai ✓' : 'Pakai'}</button>` : `<button class="button button-primary" type="button" data-shop-buy="${item.id}" ${canBuy ? '' : 'disabled'}>${canBuy ? `Beli (${item.price} Koin)` : `Butuh ${item.price - progress.coins} Koin lagi`}</button>`; return `<article class="shop-item ${isEquipped ? 'shop-item-equipped' : ''}"><div class="shop-item-icon" aria-hidden="true">${item.icon}</div><div class="shop-item-copy"><h3>${escapeHtml(item.name)}</h3><p>${escapeHtml(item.description)}</p><small>${item.price} Koin Bintang</small></div><div class="shop-item-action">${action}</div></article>`; };
    const gear = SHOP_ITEMS.filter((item) => item.category === 'gear');
    const pets = SHOP_ITEMS.filter((item) => item.category === 'pet');
    dialog.innerHTML = `<div class="shop-modal-header"><div><p class="eyebrow">Hub Penjelajah</p><h2 id="shop-modal-title">🛍️ Toko Penjelajah</h2><p class="shop-balance">⭐ ${progress.coins} Koin Bintang</p></div><button class="button button-secondary" type="button" data-shop-close>✕ Tutup</button></div><p class="shop-message" role="status" aria-live="polite">${escapeHtml(message || 'Pilih perlengkapan untuk memperkuat petualanganmu.')}</p><section class="shop-category" aria-labelledby="shop-gear-title"><h3 id="shop-gear-title">Perlengkapan &amp; Kosmetik</h3><div class="shop-items">${gear.map(renderItem).join('')}</div></section><section class="shop-category" aria-labelledby="shop-pets-title"><h3 id="shop-pets-title">Pet Pendamping 3D <small>(pilih satu)</small></h3><div class="shop-items">${pets.map(renderItem).join('')}</div></section>`;
    dialog.querySelector<HTMLButtonElement>('[data-shop-close]')?.addEventListener('click', () => dialog.close());
    dialog.querySelectorAll<HTMLButtonElement>('[data-shop-buy]').forEach((button) => button.addEventListener('click', () => {
      const result = actions.buy(button.dataset.shopBuy as ShopItemId);
      progress = result.progress;
      message = result.message;
      render();
    }));
    dialog.querySelectorAll<HTMLButtonElement>('[data-shop-equip]').forEach((button) => button.addEventListener('click', () => {
      const itemId = button.dataset.shopEquip as ShopItemId;
      progress = actions.toggleEquip(itemId);
      message = progress.equippedItems.includes(itemId) ? 'Perlengkapan dipakai. Efek 3D langsung aktif!' : 'Perlengkapan dilepas.';
      render();
    }));
  };
  return { open: (nextProgress) => { progress = nextProgress; message = ''; render(); if (!dialog.open) dialog.showModal(); }, dispose: () => { if (dialog.open) dialog.close(); dialog.remove(); } };
}