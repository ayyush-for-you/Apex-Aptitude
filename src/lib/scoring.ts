import type {
  CaseletBossResult,
  ExamMode,
  MockSet,
  RankName,
  TimeSinkEntry,
} from '../types/exam';

export function getMultiplierForStreak(streak: number): number {
  if (streak >= 8) return 3;
  if (streak >= 5) return 2;
  if (streak >= 3) return 1.5;
  return 1;
}

export function xpRequiredForNextLevel(level: number): number {
  return 100 * Math.max(1, level);
}

export function getLevelFromTotalXp(totalXp: number): {
  level: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
} {
  let remaining = Math.max(0, totalXp);
  let level = 1;
  while (remaining >= xpRequiredForNextLevel(level)) {
    remaining -= xpRequiredForNextLevel(level);
    level += 1;
  }
  return {
    level,
    xpIntoLevel: remaining,
    xpForNextLevel: xpRequiredForNextLevel(level),
  };
}

export function getRankForLevel(level: number): RankName {
  if (level >= 20) return 'Topper';
  if (level >= 15) return 'Strategist';
  if (level >= 10) return 'Analyst';
  if (level >= 5) return 'Candidate';
  return 'Aspirant';
}

export function formatXpValue(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export interface OverdriveProgressState {
  currentStreak: number;
  maxStreak: number;
  speedBonus: number;
}

export function applyOverdriveAnswer(
  state: OverdriveProgressState,
  isCorrect: boolean,
  secondsSpent: number
): {
  nextState: OverdriveProgressState;
  speedBonusEarned: number;
  multiplierApplied: number;
} {
  if (isCorrect && secondsSpent < 60) {
    const nextStreak = state.currentStreak + 1;
    const multiplier = getMultiplierForStreak(nextStreak);
    const speedBonusEarned = 5 * multiplier;
    return {
      nextState: {
        currentStreak: nextStreak,
        maxStreak: Math.max(state.maxStreak, nextStreak),
        speedBonus: state.speedBonus + speedBonusEarned,
      },
      speedBonusEarned,
      multiplierApplied: multiplier,
    };
  }

  return {
    nextState: {
      currentStreak: 0,
      maxStreak: state.maxStreak,
      speedBonus: state.speedBonus,
    },
    speedBonusEarned: 0,
    multiplierApplied: 1,
  };
}

export interface ComputedAttemptSummary {
  score: number;
  accuracy: number;
  sectionAScore: number;
  sectionBScore: number;
  matchPoints: number;
  speedBonus: number;
  bossBonus: number;
  bossesCleared: number;
  maxStreak: number;
  xpEarned: number;
  topTimeSinks: TimeSinkEntry[];
  bossResults: CaseletBossResult[];
}

export function computeAttemptSummary(params: {
  mockSet: MockSet;
  mode: ExamMode;
  answers: Record<number, number>;
  timeSpent: Record<number, number>;
  answerOrder?: number[];
}): ComputedAttemptSummary {
  const { mockSet, mode, answers, timeSpent, answerOrder } = params;

  let sectionAScore = 0;
  let sectionBScore = 0;

  const questionById = new Map<number, { correctIndex: number; section: 'A' | 'B' }>();
  for (const q of mockSet.sectionA) {
    questionById.set(q.id, { correctIndex: q.correctIndex, section: 'A' });
    if (answers[q.id] === q.correctIndex) {
      sectionAScore += 1;
    }
  }

  const bossResults: CaseletBossResult[] = [];
  let bossBonus = 0;
  let bossesCleared = 0;

  for (const c of mockSet.sectionB) {
    let correctCount = 0;
    for (const q of c.questions) {
      questionById.set(q.id, { correctIndex: q.correctIndex, section: 'B' });
      if (answers[q.id] === q.correctIndex) {
        sectionBScore += 1;
        correctCount += 1;
      }
    }
    const bonusPoints = correctCount === 5 ? 40 : correctCount === 4 ? 20 : 0;
    const defeated = correctCount >= 4;
    if (mode === 'overdrive') {
      bossBonus += bonusPoints;
      if (defeated) bossesCleared += 1;
    }
    bossResults.push({
      caseletId: c.caseletId,
      bossName: c.bossName,
      correctCount,
      bonusPoints: mode === 'overdrive' ? bonusPoints : 0,
      defeated: mode === 'overdrive' ? defeated : false,
    });
  }

  const score = sectionAScore + sectionBScore;
  const accuracy = Number(((score / mockSet.totalQuestions) * 100).toFixed(1));

  // Compute overdrive streak and speed bonus in answer sequence (fallback to ID order)
  let overdriveState: OverdriveProgressState = {
    currentStreak: 0,
    maxStreak: 0,
    speedBonus: 0,
  };

  if (mode === 'overdrive') {
    const orderedIds =
      answerOrder && answerOrder.length > 0
        ? answerOrder
        : Object.keys(answers)
            .map(Number)
            .sort((a, b) => a - b);

    const seen = new Set<number>();
    for (const qId of orderedIds) {
      if (seen.has(qId)) continue;
      seen.add(qId);
      const chosen = answers[qId];
      const meta = questionById.get(qId);
      if (chosen === undefined || !meta) continue;
      const isCorrect = chosen === meta.correctIndex;
      const secs = timeSpent[qId] ?? 0;
      overdriveState = applyOverdriveAnswer(overdriveState, isCorrect, secs).nextState;
    }
  }

  const matchPoints = mode === 'overdrive' ? score * 10 + bossBonus : 0;
  const speedBonus = mode === 'overdrive' ? overdriveState.speedBonus : 0;
  const maxStreak = mode === 'overdrive' ? overdriveState.maxStreak : 0;
  const xpEarned = mode === 'overdrive' ? matchPoints + speedBonus : score * 5;

  const allQuestionIds = [
    ...mockSet.sectionA.map((q) => q.id),
    ...mockSet.sectionB.flatMap((c) => c.questions.map((q) => q.id)),
  ];

  const topTimeSinks: TimeSinkEntry[] = allQuestionIds
    .map((id) => ({ questionId: id, seconds: Math.round(timeSpent[id] ?? 0) }))
    .filter((entry) => entry.seconds > 0)
    .sort((a, b) => b.seconds - a.seconds || a.questionId - b.questionId)
    .slice(0, 5);

  return {
    score,
    accuracy,
    sectionAScore,
    sectionBScore,
    matchPoints,
    speedBonus,
    bossBonus,
    bossesCleared,
    maxStreak,
    xpEarned,
    topTimeSinks,
    bossResults,
  };
}
