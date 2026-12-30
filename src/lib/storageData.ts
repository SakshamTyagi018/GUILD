import type { GuildData } from '../types';

export type StoredGuildDataResult = {
  data: GuildData;
  canPersist: boolean;
  error: string | null;
};

export function readGuildData(raw: string | null, initialData: GuildData): StoredGuildDataResult {
  if (raw === null) return { data: initialData, canPersist: true, error: null };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Stored GUILD data must be an object.');
    return { data: { ...initialData, ...parsed as Partial<GuildData> }, canPersist: true, error: null };
  } catch {
    return {
      data: initialData,
      canPersist: false,
      error: 'Saved GUILD data could not be read. The original stored value has been preserved.',
    };
  }
}
