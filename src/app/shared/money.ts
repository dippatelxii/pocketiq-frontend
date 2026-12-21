export interface MoneyAmount {
  amount: number;
  currency: string;
}

/**
 * Reads what a student typed, such as "1500.5", "$1,500.50" or "1 500". Returns null when unclear:
 * "1500,50" is rejected rather than being read as 150050.
 */
export function parseMoney(value: unknown): number | null {
  const text = String(value ?? '')
    .trim()
    .replace(/^\$\s*/, '');
  if (!/^(\d+|\d{1,3}([, ]\d{3})+)(\.\d{1,2})?$/.test(text)) {
    return null;
  }
  const digits = text.replace(/[, ]/g, '');
  return digits.split('.')[0].length > 10 ? null : Number(digits);
}

export function formatMoney(amount: number, currency = 'CAD'): string {
  return new Intl.NumberFormat('en-CA', { style: 'currency', currency }).format(amount);
}

/** Adds in cents and keeps currencies apart: "$2,500.00 + US$40.00". Empty string for no items. */
export function formatTotal(items: MoneyAmount[]): string {
  const cents = new Map<string, number>();
  for (const { amount, currency } of items) {
    cents.set(currency, (cents.get(currency) ?? 0) + Math.round(amount * 100));
  }
  return [...cents].map(([currency, total]) => formatMoney(total / 100, currency)).join(' + ');
}
