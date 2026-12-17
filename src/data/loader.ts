import lembahWarna from '../../bank-soal-kanonik-arunika-07-08-lembah-warna-001-008.json' with { type: 'json' };
import telukPolaAwal from '../../bank-soal-kanonik-arunika-07-08-teluk-pola-001-008.json' with { type: 'json' };
import telukPolaAkhir from '../../bank-soal-kanonik-arunika-07-08-teluk-pola-009-016.json' with { type: 'json' };
import rimbaAirAwal from '../../bank-soal-kanonik-arunika-07-08-rimba-air-001-008.json' with { type: 'json' };
import rimbaAirAkhir from '../../bank-soal-kanonik-arunika-07-08-rimba-air-009-016.json' with { type: 'json' };
import pulauEmbun from '../../bank-soal-kanonik-arunika-07-08-pulau-embun-001-016.json' with { type: 'json' };
import hutanBunyi from '../../bank-soal-kanonik-arunika-07-08-hutan-bunyi-001-016.json' with { type: 'json' };
import kampungJembatan from '../../bank-soal-kanonik-arunika-07-08-kampung-jembatan-001-008.json' with { type: 'json' };
import manifest from '../../asset-manifest-arunika-07-08-v1.json' with { type: 'json' };
import type { ArunikaData, AssetManifest, LoadedQuestion, QuestionBatch, QuestionFormat } from './types.ts';

const batches = [
  lembahWarna, telukPolaAwal, telukPolaAkhir, rimbaAirAwal,
  rimbaAirAkhir, pulauEmbun, hutanBunyi, kampungJembatan,
] as unknown as QuestionBatch[];
const assetManifest = manifest as AssetManifest;

const formatMap: Record<string, QuestionFormat> = {
  pilihan_ganda: 'multiple_choice', multiple_choice: 'multiple_choice',
  benar_salah: 'true_false', mengurutkan: 'sequencing', sequencing: 'sequencing',
  skenario: 'scenario_based', scenario_based: 'scenario_based',
  observasi_visual: 'visual_observation', visual_observation: 'visual_observation',
  audio_observation: 'audio_observation', calculation: 'calculation',
  logic: 'logic', matching: 'matching',
};

export function normalizeQuestionFormat(value: string): QuestionFormat {
  const normalized = formatMap[value];
  if (!normalized) throw new Error(`question_format tidak didukung: ${value}`);
  return normalized;
}

export function loadArunikaData(): ArunikaData {
  const assetsByQuestionId = new Map(assetManifest.assets.map((asset) => [asset.question_id, asset]));
  const questions = batches.flatMap((batch) => {
    const island = String(batch.batch_metadata.island ?? '');
    const islandCode = String(batch.batch_metadata.island_code ?? '');
    return batch.questions.map((item): LoadedQuestion => ({
      item, island, islandCode,
      normalizedFormat: normalizeQuestionFormat(item.question_format),
      asset: assetsByQuestionId.get(item.question_id),
    }));
  });
  return { batches, questions, manifest: assetManifest, islandCount: new Set(questions.map((question) => question.islandCode)).size };
}