import { describe, expect, it } from 'vitest';
import { pickFiftyFiftyEliminations } from './lifelines';

describe('lifeline helpers', () => {
  it('50:50 always eliminates exactly 2 distinct wrong indices and keeps correctIndex', () => {
    for (let correct = 0; correct < 4; correct += 1) {
      for (let seed = 0; seed < 10; seed += 1) {
        const eliminated = pickFiftyFiftyEliminations(correct, seed);
        expect(eliminated).toHaveLength(2);
        expect(eliminated[0]).not.toBe(eliminated[1]);
        expect(eliminated).not.toContain(correct);
        expect(eliminated[0]).toBeGreaterThanOrEqual(0);
        expect(eliminated[0]).toBeLessThanOrEqual(3);
        expect(eliminated[1]).toBeGreaterThanOrEqual(0);
        expect(eliminated[1]).toBeLessThanOrEqual(3);
      }
    }
  });
});
