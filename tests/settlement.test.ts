import { describe, expect, it } from 'vitest';
import { minimizeTransfers, summarizeGroupSettlement } from '../src/lib/settlement';
import type { Session } from '../src/types';

describe('settlement suggestions', () => {
  it('nets signed balances with the minimum debtor-creditor matches', () => {
    expect(minimizeTransfers({ a: -700, b: -300, organiser: 1000 })).toEqual([
      { from: 'a', to: 'organiser', amountPaise: 700 },
      { from: 'b', to: 'organiser', amountPaise: 300 },
    ]);
    expect(() => minimizeTransfers({ a: -100, organiser: 99 })).toThrow(/net to zero/);
    expect(() => minimizeTransfers({ a: 1.5, organiser: -1.5 })).toThrow(/whole paise/);
  });
  it('keeps reported contributions separate and suggests only unreported amounts', () => {
    const session: Session = { id: 's1', ref: 'GLD-001', merchant: 'Dinner', total: 20, createdAt: '2026-01-01', groupId: 'g1', lines: [
      { friendId: 'a', amount: 10, state: 'reported', contributions: [{ id: 'c1', reference: 'r1', amount: 3, createdAt: '2026-01-02', state: 'reported' }] },
      { friendId: 'b', amount: 10, state: 'pending' },
    ] };
    const ledger = summarizeGroupSettlement([session], ['a', 'b']);
    expect(ledger.totalExpensePaise).toBe(2000);
    expect(ledger.organiserPaidPaise).toBe(2000);
    expect(ledger.reportedPaise).toBe(300);
    expect(ledger.outstandingPaise).toBe(2000);
    expect(ledger.transfers).toEqual([{ from: 'a', to: 'organiser', amountPaise: 700 }, { from: 'b', to: 'organiser', amountPaise: 1000 }]);
  });

  it('includes unique session participants who are outside the selected group member list', () => {
    const session: Session = { id: 's2', ref: 'GLD-002', merchant: 'Lunch', total: 30, createdAt: '2026-01-02', groupId: 'g1', lines: [
      { friendId: 'member', amount: 10, state: 'pending' },
      { friendId: 'guest', amount: 20, state: 'pending' },
    ] };
    const ledger = summarizeGroupSettlement([session], ['member', 'member']);
    expect(ledger.members.map(row => row.friendId)).toEqual(['member', 'guest']);
    expect(ledger.members.map(row => row.originalPaise)).toEqual([1000, 2000]);
    expect(ledger.outstandingPaise).toBe(3000);
    expect(ledger.transfers.reduce((total, transfer) => total + transfer.amountPaise, 0)).toBe(3000);
  });
});
