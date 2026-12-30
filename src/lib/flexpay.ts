import type { Contribution, SplitLine } from '../types';

export type ContributionSummary = {
  originalPaise: number;
  verifiedPaise: number;
  reportedPaise: number;
  outstandingPaise: number;
  requestablePaise: number;
  status: 'pending' | 'reported' | 'partiallySettled' | 'fullySettled';
};

export function toPaise(amount: number): number {
  if (!Number.isFinite(amount) || amount < 0) throw new Error('Amount must be a valid non-negative INR value.');
  return Math.round((amount + Number.EPSILON) * 100);
}

export function parseRupeesToPaise(raw: string): number {
  const value = raw.trim();
  if (!/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(value)) throw new Error('Enter an amount with no more than two decimal places.');
  const paise = toPaise(Number(value));
  if (paise <= 0) throw new Error('Contribution must be greater than zero.');
  return paise;
}

export type ContributionInputValidation =
  | { valid: true; amountPaise: number; error: null }
  | { valid: false; amountPaise: null; error: string };

export function validateContributionInput(raw: string, maximumPaise: number): ContributionInputValidation {
  try {
    const amountPaise = parseRupeesToPaise(raw);
    if (amountPaise > maximumPaise) return { valid: false, amountPaise: null, error: 'Amount cannot exceed the available balance.' };
    return { valid: true, amountPaise, error: null };
  } catch (error) {
    return { valid: false, amountPaise: null, error: error instanceof Error ? error.message : 'Enter a valid amount.' };
  }
}

export function contributionSummary(line: SplitLine): ContributionSummary {
  const originalPaise = toPaise(line.amount);
  const entries = line.contributions ?? [];
  let verifiedPaise = entries.filter(item => item.state === 'verified').reduce((sum, item) => sum + toPaise(item.amount), 0);
  let reportedPaise = entries.filter(item => item.state === 'reported').reduce((sum, item) => sum + toPaise(item.amount), 0);

  // Older records only had one whole-line status, so retain its conservative meaning.
  if (entries.length === 0 && line.state === 'verified') verifiedPaise = originalPaise;
  if (entries.length === 0 && line.state === 'reported') reportedPaise = originalPaise;

  verifiedPaise = Math.min(originalPaise, verifiedPaise);
  reportedPaise = Math.min(Math.max(0, originalPaise - verifiedPaise), reportedPaise);
  const outstandingPaise = Math.max(0, originalPaise - verifiedPaise);
  const requestablePaise = Math.max(0, outstandingPaise - reportedPaise);
  const status = outstandingPaise === 0
    ? 'fullySettled'
    : verifiedPaise > 0
      ? 'partiallySettled'
      : reportedPaise > 0
        ? 'reported'
        : 'pending';

  return { originalPaise, verifiedPaise, reportedPaise, outstandingPaise, requestablePaise, status };
}

export function addReportedContribution(line: SplitLine, contribution: Contribution): SplitLine {
  if (!contribution.id.trim() || !contribution.reference.trim()) throw new Error('Contribution ID and reference are required.');
  const entries = line.contributions ?? [];
  if (entries.some(item => item.id === contribution.id || item.reference === contribution.reference)) {
    throw new Error('This contribution was already recorded.');
  }
  if (contribution.state !== 'reported') throw new Error('A new contribution must start as reported and unverified.');

  const cents = toPaise(contribution.amount);
  const available = contributionSummary(line).requestablePaise;
  if (cents <= 0 || cents > available) throw new Error('Contribution must be greater than zero and cannot exceed the unreported balance.');

  return { ...line, state: 'reported', contributions: [...entries, { ...contribution, amount: cents / 100 }] };
}

/** Called only after a real provider verifies the contribution server-side. */
export function verifyReportedContribution(line: SplitLine, reference: string): SplitLine {
  const entries = line.contributions ?? [];
  const index = entries.findIndex(item => item.reference === reference);
  if (index < 0 || entries[index].state !== 'reported') throw new Error('No unverified contribution exists for this reference.');
  const contributions = entries.map((item, i) => i === index ? { ...item, state: 'verified' as const } : item);
  const next = { ...line, contributions };
  const summary = contributionSummary(next);
  return { ...next, state: summary.outstandingPaise === 0 ? 'verified' : summary.reportedPaise > 0 ? 'reported' : 'pending' };
}
