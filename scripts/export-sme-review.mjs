import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(process.cwd());
const outputPath = resolve(root, 'SME_REVIEW_PACKET_07_08.md');
const bankFiles = [
  'bank-soal-kanonik-arunika-07-08-lembah-warna-001-008.json',
  'bank-soal-kanonik-arunika-07-08-teluk-pola-001-008.json',
  'bank-soal-kanonik-arunika-07-08-teluk-pola-009-016.json',
  'bank-soal-kanonik-arunika-07-08-rimba-air-001-008.json',
  'bank-soal-kanonik-arunika-07-08-rimba-air-009-016.json',
  'bank-soal-kanonik-arunika-07-08-pulau-embun-001-016.json',
  'bank-soal-kanonik-arunika-07-08-hutan-bunyi-001-016.json',
  'bank-soal-kanonik-arunika-07-08-kampung-jembatan-001-008.json',
];

const islandNames = {
  LW: 'Lembah Warna', TP: 'Teluk Pola', RA: 'Rimba Air',
  PE: 'Pulau Embun', HB: 'Hutan Bunyi', KJ: 'Kampung Jembatan',
};
const readJson = async (fileName) => JSON.parse(await readFile(resolve(root, fileName), 'utf8'));
const escapeCell = (value) => String(value ?? '').replaceAll('|', '\\|').replaceAll('\n', '<br>');
const formatValue = (value) => Array.isArray(value) ? value.join(' → ') : String(value ?? '');
const questionBlock = (question, asset) => [
  `### ${question.question_id}`,
  `- **Subject:** ${escapeCell(question.subject)} · **Topik:** ${escapeCell(question.topic)}`,
  `- **Tujuan belajar:** ${escapeCell(question.learning_objective)}`,
  `- **Format:** ${escapeCell(question.question_format)}`,
  `- **Soal:** ${escapeCell(question.question_text)}`,
  `- **Pilihan:** ${escapeCell(formatValue(question.answer_options))}`,
  `- **Jawaban kanonik:** ${escapeCell(formatValue(question.correct_answer))}`,
  `- **Catatan validasi:** ${escapeCell(question.answer_validation_note)}`,
  `- **Penjelasan:** ${escapeCell(question.explanation)}`,
  `- **Cue media/audio:** ${escapeCell(question.media_or_audio_cue)}`,
  `- **Aset:** ${escapeCell(asset.asset_id)} · ${escapeCell(asset.verification_status)}`,
  '- **Keputusan review:** [ ] Disetujui / [ ] Perlu Revisi',
  '- **Catatan Guru/SME:** _ _ _',
].join('\n');

const batches = await Promise.all(bankFiles.map(readJson));
const questions = batches.flatMap((batch) => batch.questions);
const manifest = await readJson('asset-manifest-arunika-07-08-v1.json');
const assets = new Map(manifest.assets.map((asset) => [asset.question_id, asset]));
const subjectCounts = Object.entries(questions.reduce((counts, question) => {
  counts[question.subject] = (counts[question.subject] ?? 0) + 1;
  return counts;
}, {})).sort(([left], [right]) => left.localeCompare(right));
const formatCounts = Object.entries(questions.reduce((counts, question) => {
  counts[question.question_format] = (counts[question.question_format] ?? 0) + 1;
  return counts;
}, {})).sort(([left], [right]) => left.localeCompare(right));
const visualIds = questions.filter((question) => /visual_observation|observasi_visual/.test(question.question_format)).map((question) => question.question_id);
const audioIds = questions.filter((question) => question.question_format === 'audio_observation').map((question) => question.question_id);
const grouped = new Map();
for (const question of questions) {
  const code = question.question_id.split('-')[3];
  const island = grouped.get(code) ?? [];
  island.push(question);
  grouped.set(code, island);
}

const lines = [
  '# SME Review Packet — Kepulauan Arunika 07–08',
  '',
  '> **Status:** Paket ini adalah bahan tinjauan, bukan persetujuan Guru/SME dan bukan tanda bank soal siap rilis publik.',
  '',
  '## Ringkasan Bank Soal',
  '',
  `- Total: **${questions.length}/80 soal** · **${grouped.size}/6 pulau** · ${manifest.assets.length}/80 aset termuat.`,
  `- Status tinjauan: seluruh ${questions.length} item **Perlu Tinjauan Guru/SME**.`,
  '- Status aset: seluruh 80 entri **Placeholder Prototipe**.',
  `- Distribusi subject: ${subjectCounts.map(([name, count]) => `${name} (${count})`).join(', ')}.`,
  `- Distribusi format: ${formatCounts.map(([name, count]) => `${name} (${count})`).join(', ')}.`,
  '',
  '## Sorotan Wajib Tinjau',
  '',
  '- **Near-duplicate hasil revisi:** `ARU-07-08-RA-006`, `ARU-07-08-KJ-005`.',
  `- **Observasi visual (${visualIds.length} item):** ${visualIds.map((id) => `\`${id}\``).join(', ')}.`,
  `- **Observasi audio (${audioIds.length} item):** ${audioIds.map((id) => `\`${id}\``).join(', ')}.`,
  '',
];
for (const code of ['LW', 'TP', 'RA', 'PE', 'HB', 'KJ']) {
  lines.push(`## ${islandNames[code]} (${grouped.get(code)?.length ?? 0} soal)`, '');
  for (const question of grouped.get(code) ?? []) lines.push(questionBlock(question, assets.get(question.question_id)), '');
}

if (questions.length !== 80 || assets.size !== 80) throw new Error(`Ekspor SME harus memuat 80 soal dan 80 aset; ditemukan ${questions.length} soal dan ${assets.size} aset.`);
await writeFile(outputPath, `${lines.join('\n')}\n`, 'utf8');
console.log(`EKSPOR SME LULUS: ${questions.length}/80 soal dan ${assets.size}/80 aset -> ${outputPath}`);