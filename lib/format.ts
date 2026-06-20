/** Display + currency helpers shared by the engine and the UI. */
import type { Currency } from "./types";

export const CURRENCY_META: Record<
  Currency,
  { symbol: string; fxFromUsd: number }
> = {
  USD: { symbol: "$", fxFromUsd: 1 },
  EUR: { symbol: "€", fxFromUsd: 0.92 },
  GBP: { symbol: "£", fxFromUsd: 0.79 },
  // Approximate static rates — good enough for an at-a-glance estimate.
  INR: { symbol: "₹", fxFromUsd: 83 },
};

/** Format a money amount in the given currency, e.g. `$12.40`. */
export function formatMoney(amount: number, currency: Currency): string {
  const { symbol } = CURRENCY_META[currency];
  return `${symbol}${amount.toFixed(2)}`;
}

/** Format an ingredient amount for display, e.g. `400 g` or `2 pcs`. */
export function formatQuantity(amount: number, unit: string): string {
  const rounded = Number.isInteger(amount)
    ? amount
    : Math.round(amount * 10) / 10;
  return `${rounded} ${unit}`;
}

/** Round to 2 decimal places (currency precision). */
export function round2(value: number): number {
  return Math.round(value * 100) / 100;
}
