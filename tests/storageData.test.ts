import { describe, expect, it } from 'vitest';
import { initialData } from '../src/data/defaults';
import { readGuildData } from '../src/lib/storageData';

describe('stored GUILD data recovery', () => {
  it('initializes defaults when storage is genuinely empty', () => {
    const result = readGuildData(null, initialData);
    expect(result).toEqual({ data: initialData, canPersist: true, error: null });
  });

  it('loads and preserves valid existing data while allowing normal saves', () => {
    const stored = { ...initialData, profile: { name: 'Riya', upiId: 'riya@bank' }, friends: [{ ...initialData.friends[0], name: 'Aman' }] };
    const result = readGuildData(JSON.stringify(stored), initialData);
    expect(result.data).toEqual(stored);
    expect(result.canPersist).toBe(true);
    expect(result.error).toBeNull();
  });

  it('blocks writes and preserves malformed stored data', () => {
    const malformed = '{"friends":["keep-this-record"';
    const result = readGuildData(malformed, initialData);
    expect(result.data).toBe(initialData);
    expect(result.canPersist).toBe(false);
    expect(result.error).toMatch(/preserved/);
    expect(malformed).toBe('{"friends":["keep-this-record"');
  });
});
