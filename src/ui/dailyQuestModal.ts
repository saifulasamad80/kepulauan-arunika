import { claimDailyQuest, getDailyQuestsForDate, type DailyQuestState } from '../game/dailyQuests.ts';
import type { StoredProgress } from '../game/storage.ts';

export interface DailyQuestModalActions {
  claim(questId: string): StoredProgress;
}

export interface DailyQuestModal {
  open(progress: StoredProgress): void;
  dispose(): void;
}

const escapeHtml = (value: string): string => value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character] ?? character));

export function mountDailyQuestModal(host: HTMLElement, actions: DailyQuestModalActions): DailyQuestModal {
  const dialog = document.createElement('dialog');
  dialog.className = 'daily-quest-modal';
  dialog.setAttribute('aria-labelledby', 'daily-quest-title');
  host.append(dialog);
  let progress: StoredProgress;
  let message = '';
  const render = (): void => {
    const dateKey = progress.dailyQuestState.dateKey;
    const state: DailyQuestState = progress.dailyQuestState;
    const quests = getDailyQuestsForDate(dateKey);
    const cards = quests.map((quest) => {
      const current = Math.min(quest.target, state.progress[quest.progressKey] ?? 0);
      const progressPercent = Math.round((current / quest.target) * 100);
      const claimed = state.claimedIds.includes(quest.id);
      const ready = current >= quest.target && !claimed;
      const action = claimed ? '<span class="quest-claimed">✅ Sudah diklaim</span>' : `<button class="button ${ready ? 'button-primary' : 'button-secondary'}" type="button" data-daily-claim="${escapeHtml(quest.id)}" ${ready ? '' : 'disabled'}>${ready ? `Klaim +${quest.rewardCoins} ⭐` : 'Belum selesai'}</button>`;
      return `<article class="daily-quest-card ${claimed ? 'daily-quest-complete' : ''}"><div><h3>${escapeHtml(quest.title)}</h3><p>${escapeHtml(quest.description)}</p><strong>${current}/${quest.target}</strong><div class="quest-progress-bar" role="progressbar" aria-valuenow="${current}" aria-valuemin="0" aria-valuemax="${quest.target}" aria-label="Progres ${escapeHtml(quest.title)}"><span style="width: ${progressPercent}%"></span></div></div><div class="daily-quest-action">${action}</div></article>`;
    }).join('');
    dialog.innerHTML = `<div class="daily-quest-header"><div><p class="eyebrow">Misi harian · ${escapeHtml(dateKey)}</p><h2 id="daily-quest-title">🎯 Misi Harian</h2><p class="daily-quest-subtitle">Misi berganti besok</p></div><button class="button button-secondary" type="button" data-daily-close>✕ Tutup</button></div><p class="daily-quest-message" role="status" aria-live="polite">${escapeHtml(message || 'Tiga misi sederhana. Main sebentar, kumpulkan Koin Bintang!')}</p><div class="daily-quest-list">${cards}</div>`;
    dialog.querySelector<HTMLButtonElement>('[data-daily-close]')?.addEventListener('click', () => dialog.close());
    dialog.querySelectorAll<HTMLButtonElement>('[data-daily-claim]').forEach((button) => button.addEventListener('click', () => {
      progress = actions.claim(button.dataset.dailyClaim ?? '');
      message = 'Misi selesai! Koin Bintang sudah ditambahkan satu kali.';
      render();
    }));
  };
  return { open: (nextProgress) => { progress = nextProgress; message = ''; render(); if (!dialog.open) dialog.showModal(); }, dispose: () => { if (dialog.open) dialog.close(); dialog.remove(); } };
}