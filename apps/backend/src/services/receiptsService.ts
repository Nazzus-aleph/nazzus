/**
 * In-memory mock store — stands in for the QVAC OCR/extraction output while
 * the dashboard is developed against this stack. Seeded with the 5 test
 * cases required by PROJECT-CONTEXT.md § 8 (including one low-confidence
 * case), each run through the same rules engine the real pipeline will use.
 */
import { randomUUID } from "node:crypto";
import { evaluateReceipt } from "./rulesEngine.js";
import type {
  Decision,
  ExtractedData,
  ReceiptWithDecision,
} from "../types/receipt.js";

function makeReceipt(
  fileName: string,
  extracted: ExtractedData,
  extractionConfident: boolean,
  uploadedAt: string,
): ReceiptWithDecision {
  return {
    id: randomUUID(),
    fileName,
    uploadedAt,
    extracted,
    extractionConfident,
    decision: evaluateReceipt(extracted, extractionConfident),
  };
}

const receipts: ReceiptWithDecision[] = [
  makeReceipt(
    "wholesale-invoice-001.pdf",
    {
      vendor: "Wholesale Vendor XYZ",
      date: "2026-08-10",
      amount: 320000,
      currency: "CRC",
      category: "merchandise",
      items: ["T-shirts x200", "Internal shipping"],
    },
    true,
    "2026-08-10T09:12:00.000Z",
  ),
  makeReceipt(
    "shipping-receipt-014.jpg",
    {
      vendor: "National Mail",
      date: "2026-08-11",
      amount: 68000,
      currency: "CRC",
      category: "shipping",
      items: ["National shipping x30 packages"],
    },
    true,
    "2026-08-11T14:03:00.000Z",
  ),
  makeReceipt(
    "meta-ads-august.png",
    {
      // USD on purpose — Meta Ads bills in dollars in real life, and this is
      // the one mock entry that demos currency !== "CRC" on the dashboard.
      // 125 USD ~= 65,000 CRC at the configured usd_to_crc_rate, so it
      // still lands "approved" like the original CRC-only version did.
      vendor: "Meta Ads",
      date: "2026-08-12",
      amount: 125,
      currency: "USD",
      category: "advertising",
      items: ["August conversions campaign"],
    },
    true,
    "2026-08-12T08:45:00.000Z",
  ),
  makeReceipt(
    "meli-commission-july.pdf",
    {
      vendor: "Mercado Libre - Commissions",
      date: "2026-08-05",
      amount: 45000,
      currency: "CRC",
      category: "marketplace_commission",
      items: ["July sales commission"],
    },
    true,
    "2026-08-05T11:30:00.000Z",
  ),
  makeReceipt(
    "blurry-receipt-020.jpg",
    {
      vendor: null,
      date: null,
      amount: null,
      currency: null,
      category: null,
      items: [],
    },
    false,
    "2026-08-13T16:20:00.000Z",
  ),
  // Sixth case, beyond the doc's minimum 5 — covers "rejected" (>2x limit)
  // so the dashboard demo shows all 4 decision states.
  makeReceipt(
    "google-ads-big-campaign.pdf",
    {
      vendor: "Google Ads",
      date: "2026-08-14",
      amount: 250000,
      currency: "CRC",
      category: "advertising",
      items: ["Q3 branding campaign"],
    },
    true,
    "2026-08-14T10:00:00.000Z",
  ),
];

export function listReceipts(): ReceiptWithDecision[] {
  return receipts;
}

export function getReceipt(id: string): ReceiptWithDecision | undefined {
  return receipts.find((r) => r.id === id);
}

export function addReceipt(
  fileName: string,
  extracted: ExtractedData,
  extractionConfident: boolean,
): ReceiptWithDecision {
  const receipt = makeReceipt(
    fileName,
    extracted,
    extractionConfident,
    new Date().toISOString(),
  );
  receipts.unshift(receipt);
  return receipt;
}

/**
 * Like addReceipt, but for callers that already computed the Decision
 * themselves — the real pipeline (receiptPipeline.ts), which uses
 * evaluateReceiptWithExplanation (LLM-drafted explanation) instead of the
 * template one makeReceipt/evaluateReceipt produce.
 */
export function addReceiptWithDecision(
  fileName: string,
  extracted: ExtractedData,
  extractionConfident: boolean,
  decision: Decision,
): ReceiptWithDecision {
  const receipt: ReceiptWithDecision = {
    id: randomUUID(),
    fileName,
    uploadedAt: new Date().toISOString(),
    extracted,
    extractionConfident,
    decision,
  };
  receipts.unshift(receipt);
  return receipt;
}
