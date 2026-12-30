export type UpiDetails = { vpa?: string; payeeName?: string; amount?: number; note?: string };
export function merchantNameFromUpiDetails(details: Pick<UpiDetails, 'payeeName'>): string {
  return details.payeeName ?? '';
}

export function parseUpiQr(raw: string): UpiDetails {
  const text = raw.trim();
  if (!/^upi:\/\/pay(?:\?|$)/i.test(text)) throw new Error('This QR code is not a supported UPI payment QR.');
  const query = text.slice(text.indexOf('?') + 1);
  const p = new URLSearchParams(query);
  const vpa = p.get('pa')?.trim() || undefined;
  const payeeName = p.get('pn')?.trim() || undefined;
  const rawAmount = p.get('am');
  const amount = rawAmount ? Number(rawAmount) : undefined;
  const note = p.get('tn')?.trim() || undefined;
  if (vpa && !/^[^\s@]+@[^\s@]+$/.test(vpa)) throw new Error('The QR code contains an invalid UPI ID.');
  if (rawAmount && (!Number.isFinite(amount) || amount! <= 0)) throw new Error('The QR code contains an invalid amount.');
  if (!vpa && !payeeName && amount === undefined) throw new Error('This QR code does not contain usable payment details.');
  return { vpa, payeeName, amount, note };
}
export function makeUpiLink(input: { vpa: string; name: string; amount: number; note: string }): string {
  if (!/^[^\s@]+@[^\s@]+$/.test(input.vpa)) throw new Error('Add a valid UPI ID to create a payment link.');
  if (!Number.isFinite(input.amount) || input.amount <= 0) throw new Error('Payment amount must be greater than zero.');
  const q = new URLSearchParams({ pa: input.vpa, pn: input.name, am: input.amount.toFixed(2), cu: 'INR', tn: input.note });
  return `upi://pay?${q.toString()}`;
}
