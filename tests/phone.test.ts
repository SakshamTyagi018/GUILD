import { describe, expect, it } from 'vitest';
import { contactPhoneNumbers, normalizePhoneNumber } from '../src/lib/phone';

describe('contact phone normalisation', () => {
  it('removes formatting while preserving explicit international prefixes', () => {
    expect(normalizePhoneNumber('+91 (98765) 43210')).toBe('+919876543210');
    expect(normalizePhoneNumber('0091 98765 43210')).toBe('+919876543210');
    expect(normalizePhoneNumber('98765-43210')).toBe('9876543210');
  });

  it('does not guess country codes or retain extensions', () => {
    expect(normalizePhoneNumber('020 7946 0958 ext. 23')).toBe('02079460958');
    expect(normalizePhoneNumber('123')).toBeNull();
  });

  it('removes duplicate and invalid numbers in a selected contact', () => {
    expect(contactPhoneNumbers([{ number: '+91 98765 43210' }, { number: '9876543210' }, { number: 'x' }]))
      .toEqual(['+919876543210', '9876543210']);
  });
});
