import { describe, expect, it } from 'vitest';
import { paymentTransition } from '../src/lib/payment';
describe('payment state transitions', () => {
  it('records a report without calling it verified', () => {
    expect(paymentTransition('pending', 'report')).toBe('reported');
  });
  it('only permits verification from reported state', () => {
    expect(paymentTransition('reported', 'verify')).toBe('verified');
    expect(() => paymentTransition('pending', 'verify')).toThrow();
  });
  it('does not downgrade verified payments', () => {
    expect(paymentTransition('verified', 'report')).toBe('verified');
    expect(paymentTransition('verified', 'reset')).toBe('verified');
  });
});
