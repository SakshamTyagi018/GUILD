import type { Session } from '../types';
import { contributionSummary } from './flexpay';

export type TransferSuggestion = { from: string; to: string; amountPaise: number };
export type GroupMemberLedger = { friendId: string; originalPaise: number; verifiedPaise: number; reportedPaise: number; outstandingPaise: number; requestablePaise: number };
export type GroupLedger = { totalExpensePaise: number; organiserPaidPaise: number; verifiedPaise: number; reportedPaise: number; outstandingPaise: number; members: GroupMemberLedger[]; transfers: TransferSuggestion[] };

/** Greedy debt/credit matching for a signed integer paise balance sheet. */
export function minimizeTransfers(balances: Record<string, number>): TransferSuggestion[] {
  const entries = Object.entries(balances);
  if (entries.some(([, amount]) => !Number.isSafeInteger(amount))) throw new Error('Settlement balances must be whole paise amounts.');
  const net = entries.reduce((sum, [, amount]) => sum + amount, 0);
  if (net !== 0) throw new Error('Settlement balances must net to zero.');
  const debtors = entries.filter(([, amount]) => amount < 0).map(([id, amount]) => ({ id, amount: -amount }));
  const creditors = entries.filter(([, amount]) => amount > 0).map(([id, amount]) => ({ id, amount }));
  const transfers: TransferSuggestion[] = [];
  let debtor = 0; let creditor = 0;
  while (debtor < debtors.length && creditor < creditors.length) {
    const amountPaise = Math.min(debtors[debtor].amount, creditors[creditor].amount);
    if (amountPaise > 0) transfers.push({ from: debtors[debtor].id, to: creditors[creditor].id, amountPaise });
    debtors[debtor].amount -= amountPaise;
    creditors[creditor].amount -= amountPaise;
    if (debtors[debtor].amount === 0) debtor += 1;
    if (creditors[creditor].amount === 0) creditor += 1;
  }
  return transfers;
}

export function summarizeGroupSettlement(sessions: Session[], memberIds: string[], organiserId = 'organiser'): GroupLedger {
  const members = new Map<string, GroupMemberLedger>();
  for (const friendId of memberIds) members.set(friendId, { friendId, originalPaise: 0, verifiedPaise: 0, reportedPaise: 0, outstandingPaise: 0, requestablePaise: 0 });
  let totalExpensePaise = 0; let verifiedPaise = 0; let reportedPaise = 0; let outstandingPaise = 0; let organiserPaidPaise = 0;
  for (const session of sessions) {
    totalExpensePaise += Math.round(session.total * 100);
    organiserPaidPaise += Math.round(session.total * 100); // Existing model records the organiser paying the merchant.
    for (const line of session.lines) {
      let row = members.get(line.friendId);
      if (!row) {
        row = { friendId: line.friendId, originalPaise: 0, verifiedPaise: 0, reportedPaise: 0, outstandingPaise: 0, requestablePaise: 0 };
        members.set(line.friendId, row);
      }
      const summary = contributionSummary(line);
      row.originalPaise += summary.originalPaise;
      row.verifiedPaise += summary.verifiedPaise;
      row.reportedPaise += summary.reportedPaise;
      row.outstandingPaise += summary.outstandingPaise;
      row.requestablePaise += summary.requestablePaise;
      verifiedPaise += summary.verifiedPaise;
      reportedPaise += summary.reportedPaise;
      outstandingPaise += summary.outstandingPaise;
    }
  }
  const requestable = [...members.values()].reduce((sum, row) => sum + row.requestablePaise, 0);
  const balances: Record<string, number> = { [organiserId]: requestable };
  for (const member of members.values()) balances[member.friendId] = -member.requestablePaise;
  return { totalExpensePaise, organiserPaidPaise, verifiedPaise, reportedPaise, outstandingPaise, members: [...members.values()], transfers: minimizeTransfers(balances) };
}
