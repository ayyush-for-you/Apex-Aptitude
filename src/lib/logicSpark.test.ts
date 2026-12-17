import { describe, expect, it } from 'vitest';
import { MOCK_SETS } from '../data/sets';
import { getLogicSparkHint, hintRevealsAnswer } from './logicSpark';

describe('Logic Spark safety across all extracted shortcuts', () => {
  it('never reveals the final answer for any of the 160 questions', () => {
    expect(MOCK_SETS.length).toBeGreaterThanOrEqual(2);
    for (const setObj of MOCK_SETS) {
      const allQuestions = [
        ...setObj.sectionA,
        ...setObj.sectionB.flatMap((c) => c.questions),
      ];
      expect(allQuestions).toHaveLength(80);
      for (const q of allQuestions) {
        const hint = getLogicSparkHint(q.shortcut, q);
        expect(hint.trim().length).toBeGreaterThan(0);
        expect(hintRevealsAnswer(hint, q)).toBe(false);
        expect(hint.trim()).not.toBe(q.shortcut.trim());
      }
    }
  });
});
