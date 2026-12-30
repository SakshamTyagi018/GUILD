import { describe, expect, it } from 'vitest';
import { addReportedContribution, contributionSummary, parseRupeesToPaise, validateContributionInput, verifyReportedContribution } from '../src/lib/flexpay';
import type { SplitLine } from '../src/types';

const baseLine: SplitLine = { friendId: 'rahul', amount: 300, state: 'pending' };
const report = (id: string, reference: string, amount: number) => ({ id, reference, amount, createdAt: '2026-12-29T00:00:00.000Z', state: 'reported' as const });

describe('FlexPay contribution accounting', () => {
  it('parses positive INR amounts exactly to paise', () => {
    expect(parseRupeesToPaise('100')).toBe(10000);
    expect(parseRupeesToPaise('0.05')).toBe(5);
    expect(() => parseRupeesToPaise('0')).toThrow();
    expect(() => parseRupeesToPaise('1.005')).toThrow();
  });

  it('rejects cleared, malformed, zero and out-of-range manual amounts', () => {
    expect(validateContributionInput('', 30000).valid).toBe(false);
    expect(validateContributionInput('1.005', 30000).valid).toBe(false);
    expect(validateContributionInput('0', 30000).valid).toBe(false);
    expect(validateContributionInput('300.01', 30000)).toMatchObject({ valid: false, amountPaise: null });
    expect(validateContributionInput('100.25', 30000)).toEqual({ valid: true, amountPaise: 10025, error: null });
  });

  it('keeps a reported partial payment unverified and shows the post-verification remainder', () => {
    const line = addReportedContribution(baseLine, report('c1', 'ref-1', 100));
    expect(contributionSummary(line)).toEqual({
      originalPaise: 30000, verifiedPaise: 0, reportedPaise: 10000,
      outstandingPaise: 30000, requestablePaise: 20000, status: 'reported',
    });
  });

  it('reduces the outstanding balance only after provider verification', () => {
    const line = addReportedContribution(baseLine, report('c1', 'ref-1', 100));
    const verified = verifyReportedContribution(line, 'ref-1');
    expect(contributionSummary(verified).verifiedPaise).toBe(10000);
    expect(contributionSummary(verified).outstandingPaise).toBe(20000);
    expect(contributionSummary(verified).status).toBe('partiallySettled');
  });

  it('counts verified partials once and keeps reported amounts out of verified outstanding', () => {
    const withReported = addReportedContribution(baseLine, report('c1', 'ref-1', 50));
    const withTwoReports = addReportedContribution(withReported, report('c2', 'ref-2', 100));
    const partiallyVerified = verifyReportedContribution(withTwoReports, 'ref-2');
    expect(contributionSummary(partiallyVerified)).toMatchObject({
      originalPaise: 30000,
      verifiedPaise: 10000,
      reportedPaise: 5000,
      outstandingPaise: 20000,
      requestablePaise: 15000,
      status: 'partiallySettled',
    });
  });

  it('rejects overpayment, duplicate IDs, duplicate references and negative amounts', () => {
    expect(() => addReportedContribution(baseLine, report('c1', 'ref-1', 300.01))).toThrow();
    const line = addReportedContribution(baseLine, report('c1', 'ref-1', 100));
    expect(() => addReportedContribution(line, report('c1', 'ref-2', 10))).toThrow();
    expect(() => addReportedContribution(line, report('c2', 'ref-1', 10))).toThrow();
    expect(() => addReportedContribution(baseLine, report('c2', 'ref-2', -10))).toThrow();
  });

  it('preserves legacy whole-line payment statuses', () => {
    expect(contributionSummary({ ...baseLine, state: 'reported' }).requestablePaise).toBe(0);
    expect(contributionSummary({ ...baseLine, state: 'verified' }).status).toBe('fullySettled');
  });
});
