import { describe, expect, it } from 'vitest';
import { itemWiseSplit, percentageSplit } from '../src/lib/splitModes';

describe('percentage splits', () => {
  it('allocates cents and reconciles the bill exactly', () => {
    const shares = percentageSplit(100, [{ id: 'a', percentage: 33.33 }, { id: 'b', percentage: 33.33 }, { id: 'c', percentage: 33.34 }]);
    expect(shares.map(item => item.cents)).toEqual([3333, 3333, 3334]);
    expect(shares.reduce((sum, item) => sum + item.cents, 0)).toBe(10000);
  });
  it('rejects a percentage mismatch and excess precision', () => {
    expect(() => percentageSplit(10, [{ id: 'a', percentage: 60 }, { id: 'b', percentage: 39 }])).toThrow();
    expect(() => percentageSplit(10, [{ id: 'a', percentage: 50.001 }, { id: 'b', percentage: 49.999 }])).toThrow();
  });
});

describe('item-wise splits', () => {
  it('allocates item quantities and tax proportionally without losing a paise', () => {
    const shares = itemWiseSplit(16, [
      { id: 'coffee', name: 'Coffee', unitAmount: 3.5, quantity: 2, friendIds: ['a'] },
      { id: 'snack', name: 'Snack', unitAmount: 8, quantity: 1, friendIds: ['a', 'b'] },
    ], 1, ['a', 'b']);
    expect(shares).toEqual([{ id: 'a', cents: 1173 }, { id: 'b', cents: 427 }]);
  });
  it('rejects unassigned items and totals that do not reconcile', () => {
    expect(() => itemWiseSplit(10, [{ id: 'a', name: 'Tea', unitAmount: 10, quantity: 1, friendIds: [] }], 0, ['a'])).toThrow();
    expect(() => itemWiseSplit(11, [{ id: 'a', name: 'Tea', unitAmount: 10, quantity: 1, friendIds: ['a'] }])).toThrow();
  });
});
