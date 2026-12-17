export type CaseletType =
  | 'tabular_di'
  | 'direction_sense'
  | 'coding_decoding'
  | 'quant_caselet';

export interface Question {
  id: number;
  question: string;
  options: [string, string, string, string] | string[];
  correctIndex: number;
  shortcut: string;
}

export interface DataTable {
  title?: string;
  headers: string[];
  rows: string[][];
  notes?: string[];
}

export interface Caselet {
  caseletId: string;
  bossName: string;
  type: CaseletType;
  directions: string;
  tables: DataTable[];
  questions: Question[];
}

export interface MockSet {
  id: string;
  title: string;
  subtitle?: string;
  totalQuestions: number;
  durationMinutes: number;
  sectionA: Question[];
  sectionB: Caselet[];
}

export interface MockSetsFile {
  sets: MockSet[];
}

export interface FlattenedQuestion {
  index: number; // 0 to 79
  question: Question;
  section: 'A' | 'B';
  caselet?: Caselet;
  caseletIndex?: number; // 0 to 7
  subQuestionIndex?: number; // 0 to 4
}

export type ExamMode = 'overdrive' | 'simulator';

export type RankName =
  | 'Aspirant'
  | 'Candidate'
  | 'Analyst'
  | 'Strategist'
  | 'Topper';

export interface TimeSinkEntry {
  questionId: number;
  seconds: number;
}

export interface CaseletBossResult {
  caseletId: string;
  bossName: string;
  correctCount: number;
  bonusPoints: number;
  defeated: boolean;
}

export interface AttemptRecord {
  id: string;
  setId: string;
  setTitle: string;
  mode: ExamMode;
  completedAt: string;
  score: number;
  totalQuestions: number;
  accuracy: number;
  totalSeconds: number;
  matchPoints: number;
  speedBonus: number;
  bossBonus: number;
  bossesCleared: number;
  maxStreak: number;
  sectionAScore: number;
  sectionBScore: number;
  xpEarned: number;
  levelBefore: number;
  levelAfter: number;
  isPersonalBest: boolean;
  answers: Record<number, number>; // questionId -> chosen option index
  markedIds: number[];
  timeSpent: Record<number, number>; // questionId -> seconds
  topTimeSinks: TimeSinkEntry[];
  bossResults: CaseletBossResult[];
}

export interface ActiveSimulatorSession {
  setId: string;
  startedAt: string;
  endTimestamp: number;
  currentIndex: number;
  answers: Record<number, number>;
  markedIds: number[];
  visitedIds: number[];
  timeSpent: Record<number, number>;
}

export interface UserProfile {
  version: number;
  nickname: string;
  totalXp: number;
  muted: boolean;
}

export interface ChallengePayload {
  setId: string;
  score: number;
  seconds: number;
  bosses: number;
  maxStreak: number;
  name: string;
  version: number;
}

export interface FriendComparisonEntry {
  id: string;
  addedAt: string;
  code: string;
  payload: ChallengePayload;
}
