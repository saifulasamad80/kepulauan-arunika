import type { LoadedQuestion } from '../data/types.ts';
import { DEFAULT_AVATAR_ID, type AvatarId, type QuestionProgress } from './storage.ts';

export type GameScreen = 'onboarding' | 'map' | 'island_play' | 'island_complete';
export type AnswerResult = 'correct' | 'incorrect' | undefined;

export interface GameState {
  screen: GameScreen;
  playerName: string;
  ageGroup: string;
  islandCode: string;
  questionIndex: number;
  attempts: number;
  hintVisible: boolean;
  selectedAnswer: string;
  sequence: string[];
  result: AnswerResult;
  explanationVisible: boolean;
  earnedRewards: string[];
  questionProgress: Record<string, QuestionProgress>;
  avatarId: AvatarId;
  sessionCompletedCount: number;
  wellnessBreakPending: boolean;
  coins: number;
  lastCoinReward: number;
}

export interface GameEngine {
  getState(): GameState;
  getCurrentQuestion(): LoadedQuestion;
  getIslandQuestions(islandCode: string): LoadedQuestion[];
  start(playerName: string): void;
  openMap(): void;
  openIsland(islandCode: string): void;
  openQuestionById(questionId: string): void;
  completeIsland(islandCode: string): void;
  choose(answer: string): void;
  showHint(): void;
  moveSequence(index: number, direction: -1 | 1): void;
  resetSequence(): void;
  checkAnswer(): void;
  showExplanation(): void;
  nextQuestion(): void;
  replayIsland(): void;
  setAvatar(avatarId: AvatarId): void;
  setCoins(coins: number): void;
  continueAfterWellnessBreak(): void;
  takeWellnessBreak(): void;
}

const sequenceMode = (question: LoadedQuestion): boolean =>
  question.normalizedFormat === 'sequencing' && Array.isArray(question.item.correct_answer);

const initialSequence = (options: string[]): string[] =>
  options.length > 1 ? [...options.slice(1), options[0]!] : [...options];

const emptyProgress = (): QuestionProgress => ({ completed: false, solvedAfterAttempts: null, hintsUsed: 0 });

export function createGame(
  questions: LoadedQuestion[],
  initialProgress: Record<string, QuestionProgress> = {},
  initialRewards: string[] = [],
  initialAvatarId: AvatarId = DEFAULT_AVATAR_ID,
  initialCoins = 0,
): GameEngine {
  const firstQuestion = questions[0];
  if (!firstQuestion) throw new Error('Bank soal Arunika kosong.');
  const islands = new Map<string, LoadedQuestion[]>();
  for (const question of questions) {
    const islandQuestions = islands.get(question.islandCode) ?? [];
    islandQuestions.push(question);
    islands.set(question.islandCode, islandQuestions);
  }
  const progress: Record<string, QuestionProgress> = {};
  for (const question of questions) progress[question.item.question_id] = { ...emptyProgress(), ...initialProgress[question.item.question_id] };
  let state: GameState = {
    screen: 'onboarding', playerName: '', ageGroup: '7–8 tahun', islandCode: firstQuestion.islandCode,
    questionIndex: 0, attempts: 0, hintVisible: false, selectedAnswer: '', sequence: [],
    result: undefined, explanationVisible: false, earnedRewards: [...initialRewards], questionProgress: progress,
    avatarId: initialAvatarId, sessionCompletedCount: 0, wellnessBreakPending: false, coins: Math.max(0, Math.floor(initialCoins)), lastCoinReward: 0,
  };
  const islandQuestions = (): LoadedQuestion[] => islands.get(state.islandCode) ?? [];
  const current = (): LoadedQuestion => islandQuestions()[state.questionIndex] ?? firstQuestion;
  const resetQuestion = (): void => {
    const question = current();
    state = { ...state, attempts: 0, hintVisible: false, selectedAnswer: '',
      sequence: sequenceMode(question) ? initialSequence(question.item.answer_options) : [], result: undefined, explanationVisible: false };
  };
  const updateQuestionProgress = (questionId: string, update: Partial<QuestionProgress>): void => {
    const existing = state.questionProgress[questionId] ?? emptyProgress();
    state = { ...state, questionProgress: { ...state.questionProgress, [questionId]: { ...existing, ...update } } };
  };
  resetQuestion();
  return {
    getState: () => ({ ...state, sequence: [...state.sequence], earnedRewards: [...state.earnedRewards], questionProgress: { ...state.questionProgress } }),
    getCurrentQuestion: current,
    getIslandQuestions: (islandCode) => [...(islands.get(islandCode) ?? [])],
    start: (playerName) => { state = { ...state, playerName: playerName.trim().slice(0, 24), screen: 'map' }; },
    openMap: () => { state = { ...state, screen: 'map' }; },
    openIsland: (islandCode) => { if (islandCode !== 'HUB' && !islands.has(islandCode)) return; state = { ...state, screen: 'island_play', islandCode, questionIndex: 0 }; resetQuestion(); },
    openQuestionById: (questionId) => {
      if (state.screen !== 'island_play' || state.wellnessBreakPending) return;
      const questionIndex = islandQuestions().findIndex((question) => question.item.question_id === questionId);
      if (questionIndex < 0) return;
      state = { ...state, questionIndex };
      resetQuestion();
    },
    completeIsland: (islandCode) => {
      const items = islandQuestions();
      if (state.screen !== 'island_play' || state.islandCode !== islandCode || state.wellnessBreakPending || !items.length || !items.every(({ item }) => state.questionProgress[item.question_id]?.completed)) return;
      state = { ...state, screen: 'island_complete' };
    },
    choose: (answer) => { state = { ...state, selectedAnswer: answer, result: undefined }; },
    showHint: () => { if (state.hintVisible) return; const questionId = current().item.question_id; updateQuestionProgress(questionId, { hintsUsed: (state.questionProgress[questionId]?.hintsUsed ?? 0) + 1 }); state = { ...state, hintVisible: true }; },
    moveSequence: (index, direction) => {
      if (!sequenceMode(current())) return;
      const target = index + direction;
      if (target < 0 || target >= state.sequence.length) return;
      const sequence = [...state.sequence];
      [sequence[index], sequence[target]] = [sequence[target]!, sequence[index]!];
      state = { ...state, sequence, result: undefined };
    },
    resetSequence: () => { if (sequenceMode(current())) state = { ...state, sequence: initialSequence(current().item.answer_options), result: undefined }; },
    checkAnswer: () => {
      if (state.result === 'correct') return;
      const question = current();
      const isSequence = sequenceMode(question);
      if (!isSequence && !state.selectedAnswer.trim()) return;
      const answer = question.item.correct_answer;
      const actual: string | string[] = isSequence ? state.sequence : state.selectedAnswer;
      const correct = Array.isArray(answer) ? Array.isArray(actual) && JSON.stringify(answer) === JSON.stringify(actual) : !Array.isArray(actual) && actual.trim() === String(answer).trim();
      if (correct) {
        const reward = question.item.reward_or_outcome;
        const alreadyCompleted = state.questionProgress[question.item.question_id]?.completed ?? false;
        const guardianReward = state.questionIndex === islandQuestions().length - 1;
        const coinReward = alreadyCompleted ? 0 : guardianReward ? 30 : 15 + (state.attempts === 0 ? 5 : 0);
        const earnedRewards = state.earnedRewards.includes(reward) ? state.earnedRewards : [...state.earnedRewards, reward];
        const sessionCompletedCount = state.sessionCompletedCount + 1;
        updateQuestionProgress(question.item.question_id, { completed: true, solvedAfterAttempts: state.attempts });
        state = { ...state, result: 'correct', explanationVisible: true, earnedRewards, sessionCompletedCount, wellnessBreakPending: sessionCompletedCount % 5 === 0, coins: state.coins + coinReward, lastCoinReward: coinReward };
      } else {
        const attempts = state.attempts + 1;
        state = { ...state, attempts, result: 'incorrect', hintVisible: true, explanationVisible: attempts >= 2, lastCoinReward: 0 };
      }
    },
    showExplanation: () => { state = { ...state, explanationVisible: true }; },
    nextQuestion: () => { if (state.wellnessBreakPending || (state.result !== 'correct' && !state.explanationVisible)) return; if (state.questionIndex >= islandQuestions().length - 1) { state = { ...state, screen: 'island_complete' }; return; } state = { ...state, questionIndex: state.questionIndex + 1 }; resetQuestion(); },
    replayIsland: () => { state = { ...state, screen: 'island_play', questionIndex: 0, wellnessBreakPending: false }; resetQuestion(); },
    setAvatar: (avatarId) => { state = { ...state, avatarId }; },
    setCoins: (coins) => { state = { ...state, coins: Math.max(0, Math.floor(coins)), lastCoinReward: 0 }; },
    continueAfterWellnessBreak: () => { state = { ...state, wellnessBreakPending: false }; },
    takeWellnessBreak: () => { state = { ...state, wellnessBreakPending: false, screen: 'map' }; },
  };
}