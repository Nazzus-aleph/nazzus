/**
 * Mock stand-in for QVAC OCR + Text Generation extraction. No longer wired
 * into routes/receipts.ts — POST /api/receipts/upload calls the real
 * pipeline (receiptPipeline.ts) instead. Kept in the repo on purpose as a
 * documented fallback: if QVAC fails to load on a laptop during the actual
 * demo (see PROJECT-CONTEXT.md § 9's "emergency cutover" culture), swap
 * `processReceiptUpload` back for `mockExtract` in the upload route rather
 * than debugging live.
 *
 * Scenarios rotate on every call (module-level counter), so uploading
 * several receipts in a row cycles through all 4 decision states without
 * needing different filenames — handy for demoing. A filename containing
 * "blurry"/"blur" always forces the low-confidence case on purpose, for
 * testing that state specifically.
 */
import type { ExtractedData } from "../types/receipt.js";

interface MockExtraction {
  extracted: ExtractedData;
  extractionConfident: boolean;
}

const LOW_CONFIDENCE: MockExtraction = {
  extracted: {
    vendor: null,
    date: null,
    amount: null,
    currency: null,
    category: null,
    items: [],
  },
  extractionConfident: false,
};

// One scenario per decision state the rules engine can produce, so cycling
// through uploads shows all 4 states — mirrors PROJECT-CONTEXT.md § 6/§ 7.
const SCENARIOS: MockExtraction[] = [
  {
    // approved
    extracted: {
      vendor: "Wholesale Vendor XYZ",
      date: new Date().toISOString().slice(0, 10),
      amount: 280000,
      currency: "CRC",
      category: "merchandise",
      items: ["Assorted merchandise"],
    },
    extractionConfident: true,
  },
  {
    // review — unauthorized vendor
    extracted: {
      vendor: "Unknown Vendor Inc.",
      date: new Date().toISOString().slice(0, 10),
      amount: 40000,
      currency: "CRC",
      category: "shipping",
      items: ["Express shipping"],
    },
    extractionConfident: true,
  },
  {
    // review — USD amount that, converted, exceeds its category limit
    // (demos the currency-conversion path, not just CRC)
    extracted: {
      vendor: "Meta Ads",
      date: new Date().toISOString().slice(0, 10),
      amount: 250,
      currency: "USD",
      category: "advertising",
      items: ["Reach campaign"],
    },
    extractionConfident: true,
  },
  {
    // rejected — amount exceeds 2x the limit
    extracted: {
      vendor: "Mercado Libre - Commissions",
      date: new Date().toISOString().slice(0, 10),
      amount: 200000,
      currency: "CRC",
      category: "marketplace_commission",
      items: ["Monthly sales commission"],
    },
    extractionConfident: true,
  },
  LOW_CONFIDENCE,
];

let nextScenarioIndex = 0;

export function mockExtract(fileName: string): MockExtraction {
  const lower = fileName.toLowerCase();
  if (lower.includes("blurry") || lower.includes("blur")) {
    return LOW_CONFIDENCE;
  }
  const scenario = SCENARIOS[nextScenarioIndex];
  nextScenarioIndex = (nextScenarioIndex + 1) % SCENARIOS.length;
  return scenario;
}
