import type { Currency } from "@/types/receipt";

/** Mirrors the backend's formatAmount (rulesEngine.ts) — same currency
 *  symbols/locales, so a receipt reads the same in the explanation text
 *  and on the dashboard. */
export function formatAmount(
  amount: number | null,
  currency: Currency | null,
): string {
  if (amount === null) return "—";
  if (currency === "USD") {
    return `US$${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  return `₡${amount.toLocaleString("en-US")}`;
}
