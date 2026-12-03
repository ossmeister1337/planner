import { locale } from "./i18n";

export const CURRENCIES = ["EUR", "USD", "GBP", "SEK", "NOK", "DKK", "CHF", "PLN", "CZK", "HUF", "JPY"] as const;

export type Totals = Record<string, number>;

/** Sum priced items, grouped by currency (no FX conversion). */
export function sumByCurrency(items: { price: number | null; currency: string }[]): Totals {
  const totals: Totals = {};
  for (const item of items) {
    if (item.price == null) continue;
    totals[item.currency] = (totals[item.currency] ?? 0) + Number(item.price);
  }
  return totals;
}

export function formatMoney(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat(locale, { style: "currency", currency }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
}

/** "120,00 € + 30,00 $"; falls back to zero in the trip's currency. */
export function formatTotals(totals: Totals, fallbackCurrency: string): string {
  const entries = Object.entries(totals);
  if (entries.length === 0) return formatMoney(0, fallbackCurrency);
  return entries
    .sort(([a], [b]) => (a === fallbackCurrency ? -1 : b === fallbackCurrency ? 1 : a.localeCompare(b)))
    .map(([cur, amount]) => formatMoney(amount, cur))
    .join(" + ");
}
