import { describe, expect, it } from 'vitest';
import { makeGuildRequestLink, makeRequestMessage, makeRequestUpiUri } from '../src/lib/request';

const details = { sessionRef: 'GLD-123456', sessionName: 'Dinner & drinks', memberName: 'Aman', organiserName: 'Riya', organiserVpa: 'riya@okbank', originalAmount: 300, amountRequested: 100, remainingAmount: 200 };

describe('GUILD payment requests', () => {
  it('encodes personal session details in an app deep link', () => {
    const link = makeGuildRequestLink(details);
    expect(link.startsWith('guild:///request?')).toBe(true);
    expect(link).toContain('session=Dinner+%26+drinks');
    expect(link).toContain('amount=100.00');
  });
  it('shares a request message without claiming delivery or settlement', () => {
    const message = makeRequestMessage(details);
    expect(message).toContain('Hi Aman');
    expect(message).toContain('Remaining after this request: ₹200.00');
    expect(message).toContain('does not confirm settlement');
  });
  it('keeps the UPI handoff separate and validates the request amount', () => {
    expect(makeRequestUpiUri(details)).toContain('upi://pay?');
    expect(() => makeRequestUpiUri({ ...details, amountRequested: 0 })).toThrow();
    expect(() => makeRequestUpiUri({ ...details, organiserVpa: undefined })).toThrow();
  });
});
