import { describe, expect, it } from 'vitest';
import { NEET_150_PROBLEMS } from '../src/data/neet150';
import { NEET_CATEGORIES } from '../src/data/categories';

describe('NeetCode 150 dataset integrity', () => {
  it('contains exactly 150 NeetCode 150 problems with contiguous IDs 1..150', () => {
    expect(NEET_150_PROBLEMS).toHaveLength(150);
    const ids = NEET_150_PROBLEMS.map((p) => p.id);
    expect(ids).toEqual(Array.from({ length: 150 }, (_, i) => i + 1));
  });

  it('has unique slugs and unique LeetCode IDs', () => {
    const slugs = new Set(NEET_150_PROBLEMS.map((p) => p.slug));
    const lcIds = new Set(NEET_150_PROBLEMS.map((p) => p.leetcodeId));
    expect(slugs.size).toBe(150);
    expect(lcIds.size).toBe(150);
  });

  it('matches exact NeetCode 150 category counts totaling 150', () => {
    const totalFromCats = NEET_CATEGORIES.reduce((acc, c) => acc + c.count, 0);
    expect(totalFromCats).toBe(150);

    for (const cat of NEET_CATEGORIES) {
      const actualCount = NEET_150_PROBLEMS.filter((p) => p.category === cat.name).length;
      expect(actualCount, `Category ${cat.name} count mismatch`).toBe(cat.count);
    }
  });

  it('ensures every problem is timed <= 20 min and has valid starter code & test cases', () => {
    for (const p of NEET_150_PROBLEMS) {
      expect(p.recommendedMinutes, `Problem #${p.id} recommendedMinutes`).toBeLessThanOrEqual(20);
      expect(p.recommendedMinutes, `Problem #${p.id} recommendedMinutes`).toBeGreaterThan(0);
      expect(p.starterCode.javascript.trim().length, `Problem #${p.id} JS starter`).toBeGreaterThan(10);
      expect(p.starterCode.python.trim().length, `Problem #${p.id} Py starter`).toBeGreaterThan(10);
      expect(p.starterCode.cpp.trim().length, `Problem #${p.id} C++ starter`).toBeGreaterThan(10);
      expect(p.testCases.length, `Problem #${p.id} test case count`).toBeGreaterThanOrEqual(4);

      const visible = p.testCases.filter((c) => !c.isHidden);
      const hidden = p.testCases.filter((c) => c.isHidden);
      expect(visible.length, `Problem #${p.id} visible cases`).toBeGreaterThanOrEqual(1);
      expect(hidden.length, `Problem #${p.id} hidden cases`).toBeGreaterThanOrEqual(1);

      for (const tc of p.testCases) {
        if (p.runnerKind === 'function') {
          expect(tc.input.length, `Problem #${p.id} case ${tc.id} paramTypes length`).toBe(
            p.paramTypes?.length ?? 0,
          );
        } else if (p.runnerKind === 'class') {
          const [ops, args] = tc.input as [string[], unknown[][]];
          expect(ops.length).toBe(args.length);
          expect((tc.expected as unknown[]).length).toBe(ops.length);
        }
      }
    }
  });
});
