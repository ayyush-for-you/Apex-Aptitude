import { beforeEach, describe, expect, it } from 'vitest';
import { MOCK_SETS } from '../data/sets';
import { decodeChallengeCode, encodeChallengeCode } from './challengeCode';
import {
  applyOverdriveAnswer,
  computeAttemptSummary,
  getLevelFromTotalXp,
  getMultiplierForStreak,
  getRankForLevel,
  xpRequiredForNextLevel,
} from './scoring';
import {
  loadActiveSimulatorSession,
  loadProfile,
  resetAllData,
  saveActiveSimulatorSession,
  saveProfile,
} from './storage';

describe('scoring, streaks, levels, and ranks', () => {
  it('applies exact streak multipliers', () => {
    expect(getMultiplierForStreak(0)).toBe(1);
    expect(getMultiplierForStreak(2)).toBe(1);
    expect(getMultiplierForStreak(3)).toBe(1.5);
    expect(getMultiplierForStreak(4)).toBe(1.5);
    expect(getMultiplierForStreak(5)).toBe(2);
    expect(getMultiplierForStreak(7)).toBe(2);
    expect(getMultiplierForStreak(8)).toBe(3);
    expect(getMultiplierForStreak(12)).toBe(3);
  });

  it('extends streak only for correct answers under 60s and applies multiplier to speed bonus only', () => {
    let state = { currentStreak: 0, maxStreak: 0, speedBonus: 0 };

    // 1st fast correct -> streak 1, bonus 5 * 1 = 5
    state = applyOverdriveAnswer(state, true, 25).nextState;
    expect(state).toEqual({ currentStreak: 1, maxStreak: 1, speedBonus: 5 });

    // 2nd fast correct -> streak 2, bonus +5 = 10
    state = applyOverdriveAnswer(state, true, 59).nextState;
    expect(state).toEqual({ currentStreak: 2, maxStreak: 2, speedBonus: 10 });

    // 3rd fast correct -> streak 3 (x1.5), bonus +7.5 = 17.5
    state = applyOverdriveAnswer(state, true, 40).nextState;
    expect(state).toEqual({ currentStreak: 3, maxStreak: 3, speedBonus: 17.5 });

    // Slow correct (>= 60s) resets streak and adds 0 speed bonus
    state = applyOverdriveAnswer(state, true, 60).nextState;
    expect(state).toEqual({ currentStreak: 0, maxStreak: 3, speedBonus: 17.5 });

    // Wrong answer resets streak
    state = applyOverdriveAnswer(state, true, 10).nextState;
    state = applyOverdriveAnswer(state, false, 10).nextState;
    expect(state.currentStreak).toBe(0);
    expect(state.maxStreak).toBe(3);
  });

  it('computes level thresholds 100 * n and rank tiers accurately', () => {
    expect(xpRequiredForNextLevel(1)).toBe(100);
    expect(xpRequiredForNextLevel(4)).toBe(400);

    expect(getLevelFromTotalXp(0)).toEqual({ level: 1, xpIntoLevel: 0, xpForNextLevel: 100 });
    expect(getLevelFromTotalXp(99)).toEqual({ level: 1, xpIntoLevel: 99, xpForNextLevel: 100 });
    expect(getLevelFromTotalXp(100)).toEqual({ level: 2, xpIntoLevel: 0, xpForNextLevel: 200 });
    // Level 5 requires 100+200+300+400 = 1000 XP
    expect(getLevelFromTotalXp(1000)).toEqual({ level: 5, xpIntoLevel: 0, xpForNextLevel: 500 });

    expect(getRankForLevel(1)).toBe('Aspirant');
    expect(getRankForLevel(4)).toBe('Aspirant');
    expect(getRankForLevel(5)).toBe('Candidate');
    expect(getRankForLevel(9)).toBe('Candidate');
    expect(getRankForLevel(10)).toBe('Analyst');
    expect(getRankForLevel(14)).toBe('Analyst');
    expect(getRankForLevel(15)).toBe('Strategist');
    expect(getRankForLevel(19)).toBe('Strategist');
    expect(getRankForLevel(20)).toBe('Topper');
  });

  it('computes Match Points, Boss Bonuses (4/5=20, 5/5=40), and Simulator XP accurately', () => {
    const set1 = MOCK_SETS[0];
    const answers: Record<number, number> = {};
    const timeSpent: Record<number, number> = {};

    // 5/5 on B1 (Q41-45), 4/5 on B2 (Q46-50), 3/5 on B3 (Q51-55), 2 correct in Section A
    answers[1] = set1.sectionA[0].correctIndex;
    timeSpent[1] = 20;
    answers[2] = set1.sectionA[1].correctIndex;
    timeSpent[2] = 75; // slow

    for (const q of set1.sectionB[0].questions) {
      answers[q.id] = q.correctIndex;
      timeSpent[q.id] = 30;
    }
    set1.sectionB[1].questions.forEach((q, idx) => {
      answers[q.id] = idx < 4 ? q.correctIndex : (q.correctIndex + 1) % 4;
      timeSpent[q.id] = 95;
    });
    set1.sectionB[2].questions.forEach((q, idx) => {
      answers[q.id] = idx < 3 ? q.correctIndex : (q.correctIndex + 1) % 4;
      timeSpent[q.id] = 45;
    });

    const overdrive = computeAttemptSummary({
      mockSet: set1,
      mode: 'overdrive',
      answers,
      timeSpent,
      answerOrder: [1, 2, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55],
    });

    expect(overdrive.score).toBe(14);
    expect(overdrive.sectionAScore).toBe(2);
    expect(overdrive.sectionBScore).toBe(12);
    expect(overdrive.bossesCleared).toBe(2);
    expect(overdrive.bossBonus).toBe(60); // 40 + 20
    expect(overdrive.matchPoints).toBe(14 * 10 + 60);
    // Streak sequence: Q1(fast,+5), Q2(slow,reset), Q41..45 (5 fast -> +5,+5,+7.5,+7.5,+10 = 35), Q46..50 (slow), Q51..53 (3 fast -> +5,+5,+7.5 = 17.5)
    expect(overdrive.speedBonus).toBe(5 + 35 + 17.5);
    expect(overdrive.maxStreak).toBe(5);
    expect(overdrive.xpEarned).toBe(overdrive.matchPoints + overdrive.speedBonus);
    expect(overdrive.topTimeSinks).toHaveLength(5);

    const sim = computeAttemptSummary({
      mockSet: set1,
      mode: 'simulator',
      answers,
      timeSpent,
    });
    expect(sim.score).toBe(14);
    expect(sim.matchPoints).toBe(0);
    expect(sim.speedBonus).toBe(0);
    expect(sim.bossesCleared).toBe(0);
    expect(sim.xpEarned).toBe(14 * 5);
  });
});

describe('challenge code encode/decode', () => {
  it('round-trips valid challenge codes and rejects tampered codes', () => {
    const code = encodeChallengeCode({
      setId: 'set-1',
      score: 64,
      seconds: 4120,
      bosses: 6,
      maxStreak: 9,
      name: 'Ayush',
      version: 1,
    });

    const decoded = decodeChallengeCode(code);
    expect(decoded.ok).toBe(true);
    if (decoded.ok) {
      expect(decoded.payload).toEqual({
        setId: 'set-1',
        score: 64,
        seconds: 4120,
        bosses: 6,
        maxStreak: 9,
        name: 'Ayush',
        version: 1,
      });
    }

    const tampered = code.slice(0, -1) + (code.endsWith('0') ? '1' : '0');
    expect(decodeChallengeCode(tampered).ok).toBe(false);
    expect(decodeChallengeCode('invalid-code').ok).toBe(false);
  });
});

describe('simulator timer and storage persistence', () => {
  beforeEach(() => {
    resetAllData();
  });

  it('persists active simulator session with absolute endTimestamp across reloads', () => {
    const endTimestamp = Date.now() + 7200_000;
    saveActiveSimulatorSession({
      setId: 'set-2',
      startedAt: new Date().toISOString(),
      endTimestamp,
      currentIndex: 42,
      answers: { 1: 2, 41: 0 },
      markedIds: [12, 42],
      visitedIds: [1, 12, 41, 42],
      timeSpent: { 1: 35, 41: 80 },
    });

    const restored = loadActiveSimulatorSession();
    expect(restored).not.toBeNull();
    expect(restored?.endTimestamp).toBe(endTimestamp);
    expect(restored?.currentIndex).toBe(42);
    expect(restored?.answers[41]).toBe(0);
    expect(restored?.markedIds).toEqual([12, 42]);
  });

  it('resets all apex namespaced localStorage data cleanly', () => {
    saveProfile({ version: 1, nickname: 'Tester', totalXp: 350, muted: true });
    expect(loadProfile().nickname).toBe('Tester');
    resetAllData();
    expect(loadProfile().nickname).toBe('Aspirant');
    expect(loadProfile().totalXp).toBe(0);
  });
});
