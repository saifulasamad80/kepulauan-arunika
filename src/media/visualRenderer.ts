import type { LoadedQuestion } from '../data/types.ts';
import { visualObservationRenderers } from './visualObservationRenderers.ts';

const svgWidth = 560;
const svgHeight = 250;

function escapeHtml(value: string): string {
  const entities: Record<string, string> = {
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  };
  return value.replace(/[&<>"']/g, (character) => entities[character] ?? character);
}

function svg(content: string, label: string): string {
  return `<svg class="question-svg" viewBox="0 0 ${svgWidth} ${svgHeight}" role="img" aria-label="${escapeHtml(label)}" xmlns="http://www.w3.org/2000/svg">${content}</svg>`;
}

function text(x: number, y: number, value: string, size = 18, weight = 700): string {
  return `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" text-anchor="middle" fill="#17322d">${escapeHtml(value)}</text>`;
}

function flag(x: number, colour: string, pattern: string, label: string): string {
  return `<g aria-label="${escapeHtml(label)}"><rect x="${x}" y="76" width="64" height="72" rx="10" fill="${colour}" stroke="#17322d" stroke-width="3"/><path d="M${x + 13} 91h38M${x + 13} 108h38M${x + 13} 125h38" stroke="#fff" stroke-width="3" opacity=".8"/><text x="${x + 32}" y="168" font-size="16" font-weight="800" text-anchor="middle" fill="#17322d">${pattern}</text></g>`;
}

function renderLw001(): string {
  const colours = ['#e45b5b', '#5595d8', '#63b875', '#e45b5b', '#5595d8', '#63b875'];
  const patterns = ['A', 'B', 'C', 'A', 'B', 'C'];
  const flags = colours.map((colour, index) => flag(24 + index * 74, colour, patterns[index] ?? '', `Bendera ${patterns[index]}`)).join('');
  return svg(`${text(280, 38, 'Pola bendera', 22)}${flags}<rect x="468" y="76" width="64" height="72" rx="10" fill="#fff" stroke="#17322d" stroke-width="4" stroke-dasharray="8 5"/>${text(500, 122, '?', 34, 900)}${text(500, 168, 'A / B / C', 14, 800)}`, 'Enam bendera berurutan dengan pola A, B, C, A, B, C, lalu satu slot kosong.');
}

function renderLw002(): string {
  return svg(`${text(280, 34, 'Papan petunjuk', 22)}<rect x="76" y="58" width="408" height="136" rx="18" fill="#f7d995" stroke="#17322d" stroke-width="5"/><path d="M108 158h344M280 76v82" stroke="#9d7044" stroke-width="5"/><path d="M130 113h110l-18-18m18 18-18 18M430 140H320l18-18m-18 18 18 18" fill="none" stroke="#7044a0" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>${text(185, 90, 'JEMBATAN', 15, 900)}${text(375, 90, 'KEBUN', 15, 900)}<circle cx="280" cy="158" r="17" fill="#7044a0"/>${text(280, 164, '🌉', 18, 400)}`, 'Papan petunjuk menunjukkan arah ke jembatan ungu dan kebun.');
}

function renderLw003(): string {
  return svg(`${text(280, 34, 'Campuran warna', 22)}<g><rect x="32" y="72" width="112" height="112" rx="16" fill="#e45b5b" stroke="#17322d" stroke-width="4"/><path d="M60 120c20-26 35 24 58-6" fill="none" stroke="#fff" stroke-width="8"/>${text(88, 210, 'MERAH', 16)}</g>${text(174, 140, '+', 38, 900)}<g><rect x="208" y="72" width="112" height="112" rx="16" fill="#f2c94c" stroke="#17322d" stroke-width="4"/><circle cx="264" cy="126" r="24" fill="#fff" opacity=".8"/>${text(264, 210, 'KUNING', 16)}</g>${text(350, 140, '=', 38, 900)}<g><rect x="384" y="72" width="112" height="112" rx="16" fill="#fff" stroke="#17322d" stroke-width="4" stroke-dasharray="8 5"/>${text(440, 140, '?', 36, 900)}</g>`, 'Dua palet cat merah dan kuning dipisahkan tanda tambah dan sama dengan menuju satu warna hasil yang harus ditebak.');
}

function renderLw004(): string {
  return svg(`${text(280, 34, 'Daun kembali ke tanah', 22)}<path d="M120 72c-22 22-18 58 13 70 28 12 53-9 48-38-4-24-33-41-61-32Z" fill="#b67b45" stroke="#17322d" stroke-width="4"/><path d="M129 83c10 20 14 38 12 52M137 107l24-18M139 120l28-8" stroke="#fff" stroke-width="4"/>${text(182, 174, 'DAUN KERING', 15)}<path d="M242 122h72" stroke="#17322d" stroke-width="5"/><path d="m302 110 14 12-14 12" fill="none" stroke="#17322d" stroke-width="5"/><path d="M354 72h118l-14 112H368Z" fill="#d58b4f" stroke="#17322d" stroke-width="5"/><path d="M346 72h134" stroke="#70452f" stroke-width="9" stroke-linecap="round"/>${text(413, 125, 'ORGANIK', 18, 900)}${text(413, 151, '/ KOMPOS', 16, 900)}`, 'Daun kering dimasukkan ke keranjang organik atau kompos.');
}

function renderLw005(): string {
  const labels = ['1 Pot + tanah', '2 Lubang kecil', '3 Benih', '4 Tutup tanah', '5 Siram'];
  const cards = labels.map((label, index) => {
    const x = 16 + index * 108;
    const icon = index === 0 ? '<path d="M28 105h52l-8 50H36Z" fill="#d58b4f"/><path d="M32 105h44" stroke="#17322d" stroke-width="6"/>'
      : index === 1 ? '<circle cx="54" cy="123" r="28" fill="#d58b4f"/><circle cx="54" cy="122" r="8" fill="#17322d"/>'
        : index === 2 ? '<path d="M54 150V98M54 110c-18-14-22-26-14-32 18 3 24 16 14 32Z" fill="#63b875" stroke="#17322d" stroke-width="3"/>'
          : index === 3 ? '<path d="M26 138c18-35 38-35 56 0" fill="#b67b45" stroke="#17322d" stroke-width="4"/>'
            : '<path d="M54 92v57M35 126h38" stroke="#5595d8" stroke-width="8" stroke-linecap="round"/><path d="M54 92 42 105m12-13 12 13" stroke="#5595d8" stroke-width="7" stroke-linecap="round"/>';
    return `<g><rect x="${x}" y="54" width="92" height="132" rx="14" fill="#fff" stroke="#396354" stroke-width="3"/>${icon}${text(x + 46, 207, label, 13, 800)}</g>`;
  }).join('');
  return svg(`${text(280, 30, 'Langkah menanam', 22)}${cards}`, 'Lima langkah menanam: siapkan pot dan tanah, buat lubang kecil, masukkan benih, tutup dengan tanah, lalu siram.');
}

function renderLw006(): string {
  return svg(`${text(280, 32, 'Berbagi krayon', 22)}<circle cx="170" cy="92" r="24" fill="#f3bc9a" stroke="#17322d" stroke-width="4"/><path d="M130 178v-34c0-22 80-22 80 0v34" fill="#5595d8" stroke="#17322d" stroke-width="4"/> <circle cx="350" cy="92" r="24" fill="#f3bc9a" stroke="#17322d" stroke-width="4"/><path d="M310 178v-34c0-22 80-22 80 0v34" fill="#e45b5b" stroke="#17322d" stroke-width="4"/><rect x="233" y="116" width="94" height="52" rx="10" fill="#f2c94c" stroke="#17322d" stroke-width="4"/><path d="M248 127h64M248 139h64M248 151h64" stroke="#7044a0" stroke-width="5"/>${text(170, 215, 'ANAK 1', 14)}${text(350, 215, 'ANAK 2', 14)}${text(280, 108, 'KRAYON', 13, 900)}`, 'Dua anak terlihat bersama satu kotak krayon.');
}

function renderLw007(): string {
  return svg(`${text(280, 32, 'Persegi panjang', 22)}<rect x="116" y="64" width="328" height="130" fill="#b7e9a7" stroke="#17322d" stroke-width="7"/><circle cx="116" cy="64" r="13" fill="#e45b5b" stroke="#17322d" stroke-width="3"/><circle cx="444" cy="64" r="13" fill="#5595d8" stroke="#17322d" stroke-width="3"/><circle cx="444" cy="194" r="13" fill="#63b875" stroke="#17322d" stroke-width="3"/><circle cx="116" cy="194" r="13" fill="#f2c94c" stroke="#17322d" stroke-width="3"/>${text(135, 60, '1', 14, 900)}${text(462, 60, '2', 14, 900)}${text(462, 218, '3', 14, 900)}${text(135, 218, '4', 14, 900)}`, 'Sebuah persegi panjang tegas memiliki empat titik penanda sudut bernomor satu sampai empat.');
}

function renderLw008(): string {
  const flower = (x: number, y: number, colour: string, label: string): string => `<g><circle cx="${x}" cy="${y}" r="16" fill="${colour}" stroke="#17322d" stroke-width="3"/><circle cx="${x - 14}" cy="${y + 5}" r="12" fill="${colour}"/><circle cx="${x + 14}" cy="${y + 5}" r="12" fill="${colour}"/><circle cx="${x}" cy="${y + 13}" r="12" fill="${colour}"/><circle cx="${x}" cy="${y}" r="6" fill="#f2c94c"/>${text(x, y + 46, label, 14, 900)}</g>`;
  return svg(`${text(280, 32, 'Catatan kebun', 22)}<rect x="68" y="52" width="424" height="150" rx="18" fill="#fff8dc" stroke="#17322d" stroke-width="5"/>${flower(135, 105, '#e45b5b', '2 merah')}${flower(250, 105, '#f2c94c', '3 kuning')}${flower(385, 105, '#5595d8', '1 biru')}`, 'Catatan kebun berisi dua bunga merah, tiga bunga kuning, dan satu bunga biru.');
}

function renderFallback(loaded: LoadedQuestion): string {
  const asset = loaded.asset;
  const assetType = asset?.asset_type ?? 'image';
  const iconByType: Record<string, string> = { image: '🖼️', animation: '✨', audio_sfx: '🔔', audio_tts: '🔊' };
  const icon = iconByType[assetType] ?? '🧩';
  const assetId = asset?.asset_id ?? 'Aset belum dipetakan';
  const cue = assetType === 'audio_sfx'
    ? 'Dengarkan bunyi melalui tombol audio di bawah.'
    : asset?.source_cue_text ?? loaded.item.media_or_audio_cue;
  const label = assetType === 'audio_sfx'
    ? `Placeholder audio_sfx untuk soal ${loaded.item.question_id}. Dengarkan bunyi melalui tombol audio di bawah.`
    : asset?.accessibility_alt ?? `Placeholder prototipe untuk ${loaded.item.question_id}.`;
  return svg(`<rect x="32" y="42" width="496" height="166" rx="22" fill="#dff1df" stroke="#396354" stroke-width="4"/>${text(280, 84, `${icon} ${assetType}`, 25)}${text(280, 124, assetId, 16, 800)}${text(280, 166, cue.slice(0, 58), 14, 600)}${cue.length > 58 ? text(280, 188, `${cue.slice(58, 110)}…`, 14, 600) : ''}`, label);
}

export function renderQuestionVisual(loaded: LoadedQuestion): string {
  const label = loaded.asset?.asset_type === 'audio_sfx'
    ? `Placeholder audio_sfx untuk soal ${loaded.item.question_id}. Dengarkan bunyi melalui tombol audio di bawah.`
    : loaded.asset?.accessibility_alt ?? `Placeholder prototipe untuk ${loaded.item.question_id}.`;
  const observationRenderer = visualObservationRenderers[loaded.item.question_id];
  const visual = loaded.item.question_id === 'ARU-07-08-LW-001' ? renderLw001()
    : loaded.item.question_id === 'ARU-07-08-LW-002' ? renderLw002()
      : loaded.item.question_id === 'ARU-07-08-LW-003' ? renderLw003()
        : loaded.item.question_id === 'ARU-07-08-LW-004' ? renderLw004()
          : loaded.item.question_id === 'ARU-07-08-LW-005' ? renderLw005()
            : loaded.item.question_id === 'ARU-07-08-LW-006' ? renderLw006()
              : loaded.item.question_id === 'ARU-07-08-LW-007' ? renderLw007()
                : loaded.item.question_id === 'ARU-07-08-LW-008' ? renderLw008()
                  : observationRenderer ? observationRenderer()
                    : renderFallback(loaded);
  const accessibleVisual = visual.replace(/aria-label="[^"]*"/, `aria-label="${escapeHtml(label)}"`);
  return `<div class="visual-frame">${accessibleVisual}<span class="prototype-badge">Placeholder Prototipe</span><span class="sr-only">${escapeHtml(label)}</span></div>`;
}