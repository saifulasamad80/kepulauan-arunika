import { buildCollectionSummary, type CollectionSummary } from '../game/collection.ts';
import type { LoadedQuestion } from '../data/types.ts';
import type { StoredProgress } from '../game/storage.ts';

export interface CollectionModal {
  open(progress: StoredProgress, questions: ReadonlyArray<LoadedQuestion>): void;
  dispose(): void;
}

const escapeHtml = (value: string): string => value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character] ?? character));

function renderAnimalCard(summary: CollectionSummary['animals'][number]): string {
  const content = summary.unlocked
    ? `<span class="collection-card-icon" aria-hidden="true">${summary.icon}</span><div><h3>${escapeHtml(summary.name)}</h3><p>${escapeHtml(summary.funFact)}</p></div>`
    : `<span class="collection-card-icon collection-silhouette" aria-hidden="true">?</span><div><h3>Satwa misterius</h3><p>${escapeHtml(summary.unlockHint)}</p></div>`;
  return `<article class="collection-card ${summary.unlocked ? 'collection-card-unlocked' : 'collection-card-locked'}">${content}</article>`;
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
  const render = (summary: CollectionSummary): void => {
    dialog.innerHTML = `<div class="collection-modal-header"><div><p class="eyebrow">Album penjelajah</p><h2 id="collection-modal-title">📖 Buku Koleksi Arunika</h2><p class="collection-progress" role="status">${summary.unlockedCount}/12 terbuka</p></div><button class="button button-secondary" type="button" data-collection-close>✕ Tutup</button></div><section class="collection-section" aria-labelledby="collection-animals-title"><h3 id="collection-animals-title">Satwa Habitat Nusantara</h3><div class="collection-grid">${summary.animals.map(renderAnimalCard).join('')}</div></section><section class="collection-section" aria-labelledby="collection-badges-title"><h3 id="collection-badges-title">Lencana Penjaga Pulau</h3><div class="collection-grid">${summary.badges.map(renderBadgeCard).join('')}</div></section>`;
    dialog.querySelector<HTMLButtonElement>('[data-collection-close]')?.addEventListener('click', () => dialog.close());
  };
  return {
    open: (progress, questions) => { render(buildCollectionSummary(questions, progress)); if (!dialog.open) dialog.showModal(); },
    dispose: () => { if (dialog.open) dialog.close(); dialog.remove(); },
  };
}