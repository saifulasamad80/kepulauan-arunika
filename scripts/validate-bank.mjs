import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(process.cwd());
const questionKeys = [
  'question_id', 'age_group', 'subject', 'topic', 'learning_objective',
  'question_format', 'difficulty_level', 'gameplay_trigger',
  'media_or_audio_cue', 'question_text', 'answer_options', 'correct_answer',
  'answer_validation_note', 'explanation', 'hint', 'feedback_correct',
  'feedback_incorrect', 'reward_or_outcome', 'sme_review_status',
];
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
const errors = [];
const questions = [];

async function loadJson(fileName) {
  try {
    return JSON.parse(await readFile(resolve(root, fileName), 'utf8'));
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    errors.push(`${fileName}: JSON tidak dapat dibaca: ${detail}`);
    return null;
  }
}

function sameKeys(actual, expected) {
  const actualKeys = Object.keys(actual).sort();
  const expectedKeys = [...expected].sort();
  return actualKeys.length === expectedKeys.length && actualKeys.every((key, index) => key === expectedKeys[index]);
}

function isText(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function sameDistribution(actual, expected) {
  const actualKeys = Object.keys(actual).sort();
  const expectedKeys = Object.keys(expected ?? {}).sort();
  return actualKeys.length === expectedKeys.length
    && actualKeys.every((key, index) => key === expectedKeys[index] && actual[key] === expected[key]);
}

function validAnswer(question) {
  if (!Array.isArray(question.answer_options) || question.answer_options.length === 0) return false;
  if (typeof question.correct_answer === 'string') return question.answer_options.includes(question.correct_answer);
  return Array.isArray(question.correct_answer)
    && question.correct_answer.length > 0
    && question.correct_answer.every((answer) => typeof answer === 'string' && question.answer_options.includes(answer));
}

for (const fileName of bankFiles) {
  const batch = await loadJson(fileName);
  if (!batch) continue;
  if (batch.schema_version !== 'arunika-question-v1') errors.push(`${fileName}: schema_version tidak sesuai.`);
  if (!Array.isArray(batch.questions)) {
    errors.push(`${fileName}: questions harus berupa array.`);
    continue;
  }
  const localIds = new Set();
  for (const [index, question] of batch.questions.entries()) {
    const location = `${fileName} questions[${index}]`;
    if (!sameKeys(question, questionKeys)) errors.push(`${location}: harus memiliki tepat 19 key flat kanonik.`);
    if (!isText(question.question_id)) errors.push(`${location}: question_id kosong.`);
    if (localIds.has(question.question_id)) errors.push(`${location}: question_id duplikat.`);
    localIds.add(question.question_id);
    if (question.age_group !== '7-8') errors.push(`${location}: age_group harus 7-8.`);
    if (!isText(question.subject)) errors.push(`${location}: subject kosong.`);
    if (!isText(question.media_or_audio_cue)) errors.push(`${location}: media_or_audio_cue kosong.`);
    if (!validAnswer(question)) errors.push(`${location}: correct_answer tidak cocok dengan answer_options.`);
    if (question.sme_review_status !== 'Perlu Tinjauan Guru/SME') errors.push(`${location}: status SME tidak sesuai.`);
    questions.push(question);
  }
  const distribution = {};
  for (const question of batch.questions) distribution[question.subject] = (distribution[question.subject] ?? 0) + 1;
  if (!sameDistribution(distribution, batch.topic_distribution)) errors.push(`${fileName}: topic_distribution tidak sama dengan agregasi subject.`);
}

const questionIds = questions.map((question) => question.question_id);
if (questions.length !== 80) errors.push(`Jumlah soal harus 80, ditemukan ${questions.length}.`);
if (new Set(questionIds).size !== questionIds.length) errors.push('question_id global tidak unik.');

const manifest = await loadJson('asset-manifest-arunika-07-08-v1.json');
const assets = manifest?.assets;
if (!Array.isArray(assets)) {
  errors.push('Manifest: assets harus berupa array.');
} else {
  if (assets.length !== 80) errors.push(`Manifest: jumlah assets harus 80, ditemukan ${assets.length}.`);
  const assetIds = assets.map((asset) => asset.question_id);
  if (new Set(assetIds).size !== assetIds.length) errors.push('Manifest: question_id asset tidak unik.');
  if (assetIds.length !== questionIds.length || assetIds.some((id) => !questionIds.includes(id))) errors.push('Manifest: pemetaan question_id tidak 1-ke-1.');
  for (const [index, asset] of assets.entries()) {
    for (const key of ['asset_id', 'question_id', 'asset_type', 'file_path', 'source_cue_text', 'visual_or_audio_facts_to_verify', 'accessibility_alt', 'verification_status']) {
      if (!isText(asset[key])) errors.push(`Manifest assets[${index}]: ${key} kosong.`);
    }
    if (asset.verification_status !== 'Placeholder Prototipe') errors.push(`Manifest assets[${index}]: status tidak sesuai.`);
  }
}

if (errors.length > 0) {
  console.error(`VALIDASI BANK GAGAL (${errors.length} error)`);
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(`VALIDASI BANK LULUS: ${bankFiles.length} artefak, ${questions.length} soal, ${new Set(questionIds).size} question_id unik, dan ${assets.length} entri manifest.`);
}