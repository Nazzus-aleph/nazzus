/**
 * Deterministic if/else rules engine — mirrors business_rules.json from
 * PROJECT-CONTEXT.md. The LLM/OCR side (QVAC, per the team's real plan)
 * never decides the outcome; it only extracts data and drafts the
 * explanation sentence. This keeps the decision auditable and impossible to
 * hallucinate a threshold for.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import type { Decision, DecisionStatus, ExtractedData } from "../types/receipt.js";
import { draftExplanation } from "../lib/qvac.js";

interface BusinessRules {
  authorized_vendors: string[];
  category_limits: Record<string, number>;
  usd_to_crc_rate: number;
}

const __dirname = dirname(fileURLToPath(import.meta.url));
const rules: BusinessRules = JSON.parse(
  readFileSync(join(__dirname, "..", "data", "business_rules.json"), "utf-8"),
);

const AUTHORIZED_VENDORS = new Set(rules.authorized_vendors);
const CATEGORY_LIMITS: Record<string, number> = rules.category_limits;
// category_limits is CRC-denominated — USD amounts get converted through
// this before ever being compared against a limit. Manually maintained (see
// business_rules.json's _comment_exchange_rate), no live fetch.
const USD_TO_CRC_RATE = rules.usd_to_crc_rate;

interface RuleOutcome {
  status: DecisionStatus;
  /** Short factual note — what the code decided and why, in plain terms.
   *  Used both as the fallback template explanation and as the fact the
   *  LLM is handed to phrase naturally (never asked to decide from). */
  reason: string;
}

function decide(
  extracted: ExtractedData,
  extractionConfident: boolean,
): RuleOutcome {
  if (
    !extractionConfident ||
    extracted.vendor === null ||
    extracted.amount === null ||
    extracted.category === null
  ) {
    return {
      status: "unreadable",
      reason:
        "Could not extract the vendor and/or amount with enough confidence — flagged for manual review instead of forcing a decision.",
    };
  }

  const { vendor, amount, category } = extracted;
  // currency is only null when amount is too (see structureReceipt) — the
  // !extractionConfident / amount === null guard above already excludes
  // that case, so this is always "CRC" or "USD" here.
  const currency = extracted.currency ?? "CRC";
  const limit = CATEGORY_LIMITS[category];
  const amountInCRC = currency === "USD" ? amount * USD_TO_CRC_RATE : amount;
  const amountText =
    currency === "USD"
      ? `${formatAmount(amount, currency)} (≈${formatAmount(amountInCRC, "CRC")} at the exchange rate of ₡${USD_TO_CRC_RATE}/USD)`
      : formatAmount(amount, currency);

  if (!AUTHORIZED_VENDORS.has(vendor)) {
    return {
      status: "review",
      reason: `"${vendor}" is not on the list of authorized vendors — review is recommended before approving.`,
    };
  }

  if (limit === undefined) {
    return {
      status: "review",
      reason: `The "${category}" category has no limit defined in business_rules.json — review is recommended.`,
    };
  }

  if (amountInCRC > limit * 2) {
    return {
      status: "rejected",
      reason: `The ${amountText} expense on ${category} exceeds double the limit (${formatAmount(limit, "CRC")}) for this category.`,
    };
  }

  if (amountInCRC > limit) {
    return {
      status: "review",
      reason: `The ${amountText} expense on ${category} exceeds the ${formatAmount(limit, "CRC")} limit for this category, review is recommended.`,
    };
  }

  return {
    status: "approved",
    reason: `"${vendor}" is an authorized vendor and the ${amountText} amount is within the ${category} limit (${formatAmount(limit, "CRC")}).`,
  };
}

/**
 * Synchronous, template-explanation version — no LLM call. Used for mock
 * data (receiptsService.ts) and anywhere a fast, deterministic-text result
 * is enough. `reason` doubles as `explanation` here.
 */
export function evaluateReceipt(
  extracted: ExtractedData,
  extractionConfident: boolean,
): Decision {
  const { status, reason } = decide(extracted, extractionConfident);
  return { status, explanation: reason };
}

/**
 * Real-pipeline version — same deterministic `decide()`, but the
 * explanation sentence is phrased by QVAC Text Generation
 * (`draftExplanation`) instead of the fixed template. The LLM only rewords
 * `reason`; it never sees the raw rules or gets to change `status`.
 */
export async function evaluateReceiptWithExplanation(
  extracted: ExtractedData,
  extractionConfident: boolean,
  modelId?: string,
): Promise<Decision> {
  const { status, reason } = decide(extracted, extractionConfident);
  const explanation = await draftExplanation(reason, modelId);
  return { status, explanation };
}

function formatAmount(amount: number, currency: "CRC" | "USD"): string {
  if (currency === "USD") {
    return `US$${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  return `₡${amount.toLocaleString("en-US")}`;
}
