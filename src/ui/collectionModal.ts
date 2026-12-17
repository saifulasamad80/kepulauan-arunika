import { buildCollectionSummary, type CollectionSummary } from '../game/collection.ts';
import type { LoadedQuestion } from '../data/types.ts';
import { EXPLORER_AVATARS, type AvatarId, type StoredProgress } from '../game/storage.ts';
import { isCompanionUnlocked } from '../game/companions.ts';
import type { IslandCode } from '../world/islandThemes.ts';

export interface CollectionModal {
  open(progress: StoredProgress, questions: ReadonlyArray<LoadedQuestion>, onSelectCompanion: (avatarId: AvatarId) => void): void;
  dispose(): void;
}

const escapeHtml = (value: string): string => value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character] ?? character));

const COMPANION_BY_ZONE: Readonly<Partial<Record<IslandCode, AvatarId>>> = { LW: 'kupu', TP: 'penyu', HB: 'cendrawasih', RA: 'kucing' };

function renderAnimalCard(summary: CollectionSummary['animals'][number], activeAvatarId: AvatarId): string {
  const companionId = COMPANION_BY_ZONE[summary.zone];
  const companion = companionId ? EXPLORER_AVATARS.find((item) => item.id === companionId) : undefined;
  const companionAvailable = Boolean(companion && isCompanionUnlocked(companion.id, summary.unlocked ? [summary.zone] : [], activeAvatarId));
  const companionAction = companionAvailable && companion
    ? companion.id === activeAvatarId
      ? '<button class="button button-secondary" type="button" disabled>Sedang Menemani ✓</button>'
      : `<button class="button button-primary" type="button" data-select-companion="${companion.id}">Jadikan Teman Aktif</button>`
    : '';
  const content = summary.unlocked
    ? `<span class="collection-card-icon" aria-hidden="true">${summary.icon}</span><div><h3>${escapeHtml(summary.name)}</h3><p>${escapeHtml(summary.funFact)}</p>${companionAction}</div>`
    : companionAvailable && companion
      ? `<span class="collection-card-icon" aria-hidden="true">${companion.icon}</span><div><h3>${escapeHtml(companion.label)}</h3><p>${escapeHtml(summary.unlockHint)}</p>${companionAction}</div>`
      : `<span class="collection-card-icon collection-silhouette" aria-hidden="true">?</span><div><h3>Satwa misterius</h3><p>${escapeHtml(summary.unlockHint)}</p></div>`;
  return `<article class="collection-card ${summary.unlocked || companionAvailable ? 'collection-card-unlocked' : 'collection-card-locked'}">${content}</article>`;
}

function renderBadgeCard(summary: CollectionSummary['badges'][number]): string {
  const content = summary.unlocked
    ? `<span class="collection-card-icon" aria-hidden="true">${summary.icon}</span><div><h3>${escapeHtml(summary.badge)}</h3><p>${escapeHtml(summary.guardianName)}</p></div>`
    : `<span class="collection-card-icon collection-silhouette" aria-hidden="true">?</span><div><h3>Lencana misterius</h3><p>Jawab semua soal di pulau ini: ${summary.completed}/${summary.total} selesai.</p></div>`;
  return `<article class="collection-card ${summary.unlocked ? 'collection-card-unlocked' : 'collection-card-locked'}">${content}</article>`;
}

export function mountCollectionModal(host: HTMLElement): CollectionModal {
  const dialog = document.createElement('dialog');
  dialog.className = 'collection-modal';
  dialog.setAttribute('aria-labelledby', 'collection-modal-title');
  host.append(dialog);
  const render = (summary: CollectionSummary, activeAvatarId: AvatarId, onSelectCompanion: (avatarId: AvatarId) => void): void => {
    dialog.innerHTML = `<div class="collection-modal-header"><div><p class="eyebrow">Album penjelajah</p><h2 id="collection-modal-title">📖 Buku Koleksi Arunika</h2><p class="collection-progress" role="status">${summary.unlockedCount}/12 terbuka</p></div><button class="button button-secondary" type="button" data-collection-close>✕ Tutup</button></div><section class="collection-section" aria-labelledby="collection-animals-title"><h3 id="collection-animals-title">Satwa Habitat Nusantara</h3><div class="collection-grid">${summary.animals.map((animal) => renderAnimalCard(animal, activeAvatarId)).join('')}</div></section><section class="collection-section" aria-labelledby="collection-badges-title"><h3 id="collection-badges-title">Lencana Penjaga Pulau</h3><div class="collection-grid">${summary.badges.map(renderBadgeCard).join('')}</div></section>`;
    dialog.querySelector<HTMLButtonElement>('[data-collection-close]')?.addEventListener('click', () => dialog.close());
    dialog.querySelectorAll<HTMLButtonElement>('[data-select-companion]').forEach((button) => button.addEventListener('click', () => { const avatarId = button.dataset.selectCompanion as AvatarId | undefined; if (!avatarId) return; onSelectCompanion(avatarId); render(summary, avatarId, onSelectCompanion); }));
  };
  return {
    open: (progress, questions, onSelectCompanion) => { render(buildCollectionSummary(questions, progress), progress.avatarId, onSelectCompanion); if (!dialog.open) dialog.showModal(); },
    dispose: () => { if (dialog.open) dialog.close(); dialog.remove(); },
  };
}