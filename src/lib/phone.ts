/** Normalize formatting without guessing a country code for national numbers. */
export function normalizePhoneNumber(input: string): string | null {
  let value = input.trim();
  if (!value) return null;
  value = value.replace(/(?:ext\.?|x)\s*\d+\s*$/i, '').trim();
  const international = value.startsWith('+') || value.startsWith('00');
  if (value.startsWith('00')) value = value.slice(2);
  const digits = value.replace(/\D/g, '');
  if (digits.length < 4 || digits.length > 15) return null;
  return international ? `+${digits}` : digits;
}

export function contactPhoneNumbers(phoneNumbers?: Array<{ number?: string }>): string[] {
  return [...new Set((phoneNumbers ?? [])
    .map(phone => phone.number ? normalizePhoneNumber(phone.number) : null)
    .filter((number): number is string => number !== null))];
}
