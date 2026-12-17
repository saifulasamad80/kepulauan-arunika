export type QuestionFormat =
  | 'multiple_choice'
  | 'true_false'
  | 'sequencing'
  | 'scenario_based'
  | 'visual_observation'
  | 'audio_observation'
  | 'calculation'
  | 'logic'
  | 'matching';

export type AnswerValue = string | string[];

export interface QuestionItem {
  question_id: string;
  age_group: string;
  subject: string;
  topic: string;
  learning_objective: string;
  question_format: string;
  difficulty_level: string;
  gameplay_trigger: string;
  media_or_audio_cue: string;
  question_text: string;
  answer_options: string[];
  correct_answer: AnswerValue;
  answer_validation_note: string;
  explanation: string;
  hint: string;
  feedback_correct: string;
  feedback_incorrect: string;
  reward_or_outcome: string;
  sme_review_status: string;
}

export interface QuestionBatch {
  schema_version: string;
  bank_name: string;
  batch_metadata: Record<string, unknown>;
  previous_batch_audit: Record<string, unknown>;
  batch_quality_check: Record<string, unknown>;
  topic_distribution: Record<string, number>;
  questions: QuestionItem[];
}

export type AssetType = 'image' | 'animation' | 'audio_sfx' | 'audio_tts';

export interface AssetManifestEntry {
  asset_id: string;
  question_id: string;
  asset_type: AssetType;
  file_path: string;
  source_cue_text: string;
  visual_or_audio_facts_to_verify: string;
  accessibility_alt: string;
  verification_status: string;
}

export interface AssetManifest {
  manifest_version: string;
  schema_version: string;
  age_group: string;
  language: string;
  strategy: string;
  verification_status: string;
  assets: AssetManifestEntry[];
}

export interface LoadedQuestion {
  item: QuestionItem;
  island: string;
  islandCode: string;
  normalizedFormat: QuestionFormat;
  asset: AssetManifestEntry | undefined;
}

export interface ArunikaData {
  batches: QuestionBatch[];
  questions: LoadedQuestion[];
  manifest: AssetManifest;
  islandCount: number;
}