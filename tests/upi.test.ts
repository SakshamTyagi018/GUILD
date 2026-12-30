import { describe, expect, it } from 'vitest';
import { makeUpiLink, merchantNameFromUpiDetails, parseUpiQr } from '../src/lib/upi';
describe('UPI QR parsing', () => {
  it('extracts optional payment fields', () => {
    expect(parseUpiQr('upi://pay?pa=cafe%40okaxis&pn=Corner%20Cafe&am=1250.50&tn=Lunch')).toEqual({ vpa: 'cafe@okaxis', payeeName: 'Corner Cafe', amount: 1250.5, note: 'Lunch' });
  });
  it('accepts a valid QR without an amount', () => {
    expect(parseUpiQr('upi://pay?pa=cafe%40okaxis')).toEqual({ vpa: 'cafe@okaxis', payeeName: undefined, amount: undefined, note: undefined });
  });
  it('passes the UPI payee name through as the split merchant name', () => {
    const details = parseUpiQr('upi://pay?pa=merchant%40okaxis&pn=Merchant&am=300.00');
    expect(details.payeeName).toBe('Merchant');
    expect(merchantNameFromUpiDetails(details)).toBe('Merchant');
  });
  it('rejects non-UPI, malformed and zero-amount codes', () => {
    expect(() => parseUpiQr('https://example.com')).toThrow();
    expect(() => parseUpiQr('upi://pay?pa=bad%20vpa')).toThrow();
    expect(() => parseUpiQr('upi://pay?pa=cafe%40okaxis&am=0')).toThrow();
  });
  it('builds a handoff URI with INR and exact amount', () => {
    expect(makeUpiLink({ vpa: 'arun@okaxis', name: 'Arun', amount: 12.5, note: 'GUILD GLD-1' })).toContain('am=12.50');
  });
});
