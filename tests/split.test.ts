import { describe, expect, it } from 'vitest';
import { equalSplit, validateShares } from '../src/lib/split';
describe('split calculation', () => {
  it('distributes remainder cents without losing money', () => {
    const result = equalSplit(10, ['a', 'b', 'c']);
    expect(result.map(x => x.cents)).toEqual([334, 333, 333]);
    expect(result.reduce((n, x) => n + x.cents, 0)).toBe(1000);
  });
  it('handles an empty circle and rejects negative totals', () => {
    expect(equalSplit(2, [])).toEqual([]);
    expect(() => equalSplit(-1, ['a'])).toThrow();
  });
  it('validates custom amounts to the cent', () => {
    expect(validateShares(10, { a: 3.34, b: 3.33, c: 3.33 })).toBe(true);
    expect(validateShares(10, { a: 3, b: 3, c: 3 })).toBe(false);
    expect(validateShares(10, { a: -1, b: 11 })).toBe(false);
  });
});
