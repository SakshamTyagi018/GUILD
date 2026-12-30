export type Share = { id: string; cents: number };
export function equalSplit(totalRupees: number, ids: string[]): Share[] {
  if (!Number.isFinite(totalRupees) || totalRupees < 0) throw new Error('Amount must be zero or more.');
  if (!ids.length) return [];
  const total = Math.round(totalRupees * 100);
  const base = Math.floor(total / ids.length);
  const remainder = total - base * ids.length;
  return ids.map((id, i) => ({ id, cents: base + (i < remainder ? 1 : 0) }));
}
export function validateShares(totalRupees: number, amounts: Record<string, number>): boolean {
  const values = Object.values(amounts);
  return values.length > 0 && values.every(v => Number.isFinite(v) && v >= 0) &&
    values.reduce((sum, v) => sum + Math.round(v * 100), 0) === Math.round(totalRupees * 100);
}
export const inr = (amount: number) => `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
