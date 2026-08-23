import type { Moneda } from "@/types/receipt";

/** Mirrors the backend's formatMonto (rulesEngine.ts) — same currency
 *  symbols/locales, so a receipt reads the same in the explanation text
 *  and on the dashboard. */
export function formatMonto(
  monto: number | null,
  moneda: Moneda | null,
): string {
  if (monto === null) return "—";
  if (moneda === "USD") {
    return `US$${monto.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  return `₡${monto.toLocaleString("es-CR")}`;
}
