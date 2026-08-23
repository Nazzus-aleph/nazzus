/**
 * QVAC Text Generation, used two ways — both non-decisional:
 *  - Structuring: structures raw OCR text into {vendor,date,amount,currency,
 *    category,items}, via native structured output (responseFormat:
 *    json_schema — llama.cpp enforces the schema via GBNF, so malformed
 *    JSON is a model-crash case, not a routine one; still retries once for
 *    that edge).
 *  - Explanation: rewords a rules-engine decision into a natural-language
 *    explanation sentence (draftExplanation).
 * The LLM never decides approved/review/rejected — that's rulesEngine.ts's
 * job (§5, PROJECT-CONTEXT.md). Both uses share one cached model
 * (loadExtractionModel) — only one 4B model loaded at a time, per the RAM
 * budget in §12.
 */
import {
  loadModel,
  unloadModel,
  completion,
  ocr,
  QWEN3_4B_INST_Q4_K_M,
  OCR_LATIN,
} from "@qvac/sdk";
import type { ExtractedData } from "../types/receipt.js";

const EXTRACTION_SCHEMA = {
  type: "object",
  properties: {
    vendor: { type: ["string", "null"] },
    date: { type: ["string", "null"] },
    amount: { type: ["number", "null"] },
    currency: { type: ["string", "null"] },
    category: { type: ["string", "null"] },
    items: { type: "array", items: { type: "string" } },
  },
  required: ["vendor", "date", "amount", "currency", "category", "items"],
};

const SYSTEM_PROMPT = `You extract data from expense receipts for a Costa Rican ecommerce business.
You're given the raw text (OCR output, may contain errors) of a receipt or invoice.
Return ONLY the JSON with this exact shape:
{"vendor": string|null, "date": string|null (YYYY-MM-DD format), "amount": number|null, "currency": "CRC"|"USD"|null, "category": string|null, "items": string[]}

Valid values for "category": merchandise, shipping, advertising, marketplace_commission.

For "currency": "USD" if the text has "$", "USD", "dollars" or similar; "CRC" if it has "₡", "CRC", "colones"; if the receipt doesn't explicitly indicate a currency, assume "CRC" (the business's home currency) instead of null.
"amount" is always the plain number in whichever currency you identified, with no symbols or thousands separators.

If the text isn't enough to determine vendor, date, amount, or category with reasonable confidence, use null for THAT field.
NEVER make up a vendor, date, or amount that isn't clearly present in the text — null is better than a guessed value.`;

let cachedModelId: string | null = null;
// Caches the in-flight load, not just the resolved id — two concurrent
// callers (e.g. warmUpModels' Promise.all, or a chat query racing an
// upload) would otherwise both see cachedModelId as null and both call
// loadModel() for the same model, and QVAC rejects the second one with
// MODEL_LOAD_FAILED ("already registered"). Found by actually running two
// RAG syncs concurrently at startup, not assumed.
let loadingModel: Promise<string> | null = null;

export async function loadExtractionModel(): Promise<string> {
  if (cachedModelId) return cachedModelId;
  if (!loadingModel) {
    loadingModel = loadModel({
      modelSrc: QWEN3_4B_INST_Q4_K_M,
      // QVAC's own default ctx_size is 1024 (LLM_CONFIG_DEFAULTS in the
      // SDK) — that's prompt + generationParams.predict combined, not just
      // the prompt. answerChatQuery's predict:1024 alone already meets that
      // ceiling before counting any prompt tokens, so a real RAG context
      // (even a modest one — found this by hitting CONTEXT_OVERFLOW on a
      // ~300-char/300-token prompt, not a huge one) reliably overflows it.
      // QWEN3-4B natively supports far more than this; 8192 gives headroom
      // for chat's retrieved context + thinking + answer without being
      // wasteful for a local CPU demo.
      modelConfig: { ctx_size: 8192 },
    })
      .then((id) => {
        cachedModelId = id;
        return id;
      })
      .finally(() => {
        loadingModel = null;
      });
  }
  return loadingModel;
}

export async function unloadExtractionModel(): Promise<void> {
  if (!cachedModelId) return;
  await unloadModel({ modelId: cachedModelId });
  cachedModelId = null;
}

let cachedOcrModelId: string | null = null;
let loadingOcrModel: Promise<string> | null = null;

export async function loadOcrModel(): Promise<string> {
  if (cachedOcrModelId) return cachedOcrModelId;
  if (!loadingOcrModel) {
    loadingOcrModel = loadModel({
      modelSrc: OCR_LATIN,
      modelConfig: {
        langList: ["en"],
        magRatio: 1.5,
        defaultRotationAngles: [90, 180, 270],
        contrastRetry: true,
        lowConfidenceThreshold: 0.5,
        recognizerBatchSize: 1,
      },
    })
      .then((id) => {
        cachedOcrModelId = id;
        return id;
      })
      .finally(() => {
        loadingOcrModel = null;
      });
  }
  return loadingOcrModel;
}

export async function unloadOcrModel(): Promise<void> {
  if (!cachedOcrModelId) return;
  await unloadModel({ modelId: cachedOcrModelId });
  cachedOcrModelId = null;
}

/**
 * Runs QVAC OCR over an image (raw buffer or file path — see
 * `OCRClientParams`) and joins the detected text blocks into one string,
 * the same shape the pipeline test scripts feed to the extraction model.
 */
export async function runOcr(
  image: Buffer | string,
  modelId?: string,
): Promise<string> {
  const id = modelId ?? (await loadOcrModel());
  const { blocks } = ocr({
    modelId: id,
    image,
    options: { paragraph: false },
  });
  const result = await blocks;
  return result.map((b) => b.text).join("\n");
}

export interface StructureResult {
  extracted: ExtractedData;
  extractionConfident: boolean;
  rawModelOutput: string;
}

async function runExtraction(modelId: string, ocrText: string): Promise<string> {
  const run = completion({
    modelId,
    stream: false,
    // No caching — each receipt is an independent request, not a
    // conversation turn. Without this, repeated calls against the same
    // loaded modelId were observed to accumulate context and eventually
    // hit CONTEXT_OVERFLOW after a handful of receipts (found by running
    // the full pipeline over the 5 fixtures, not assumed).
    kvCache: false,
    generationParams: { predict: 512 },
    history: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: ocrText },
    ],
    responseFormat: {
      type: "json_schema",
      json_schema: {
        name: "receipt_extraction",
        schema: EXTRACTION_SCHEMA,
        strict: true,
      },
    },
  });
  const result = await run.final;
  return result.contentText;
}

function tryParse(text: string): Record<string, unknown> | null {
  try {
    const parsed: unknown = JSON.parse(text.trim());
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Structures raw OCR text into ExtractedData. `extractionConfident` mirrors
 * the same gate rulesEngine.ts checks (vendor/amount/category all present)
 * — kept in sync deliberately so "unreadable" means the same thing
 * everywhere in the pipeline.
 */
export async function structureReceipt(
  ocrText: string,
  modelId?: string,
): Promise<StructureResult> {
  const id = modelId ?? (await loadExtractionModel());

  let rawOutput = await runExtraction(id, ocrText);
  let parsed = tryParse(rawOutput);

  if (!parsed) {
    // Simple retry — a second constrained-output pass is cheap and covers
    // the rare case where generation still slipped.
    rawOutput = await runExtraction(id, ocrText);
    parsed = tryParse(rawOutput);
  }

  if (!parsed) {
    return {
      extracted: {
        vendor: null,
        date: null,
        amount: null,
        currency: null,
        category: null,
        items: [],
      },
      extractionConfident: false,
      rawModelOutput: rawOutput,
    };
  }

  const amount = typeof parsed.amount === "number" ? parsed.amount : null;
  const extracted: ExtractedData = {
    vendor: typeof parsed.vendor === "string" ? parsed.vendor : null,
    date: typeof parsed.date === "string" ? parsed.date : null,
    amount,
    // Model was told to default to "CRC" over null, but never trust that
    // blindly — anything that isn't literally "USD" resolves to "CRC" here
    // too, and there's no currency to speak of once amount itself is null.
    currency: amount === null ? null : parsed.currency === "USD" ? "USD" : "CRC",
    category: typeof parsed.category === "string" ? parsed.category : null,
    items: Array.isArray(parsed.items)
      ? parsed.items.filter((i): i is string => typeof i === "string")
      : [],
  };

  const extractionConfident =
    extracted.vendor !== null &&
    extracted.amount !== null &&
    extracted.category !== null;

  return { extracted, extractionConfident, rawModelOutput: rawOutput };
}

const EXPLANATION_SYSTEM_PROMPT = `You write explanations for an ecommerce expense-approval system.
You're given a fact already decided by code (a business rule, not you) — your only job is to
rewrite it as ONE clear sentence in English that a person can validate in 5 seconds.

Rules:
- One sentence only. No preamble, no "sure", no explaining that you're an AI.
- Don't add data that isn't in the fact you were given.
- Don't change the outcome or suggest a different one — just phrase it better.`;

/**
 * Rewords a rules-engine `reason` (a plain-code fact) into one natural
 * sentence — reuses the extraction model (same 4B budget, per
 * PROJECT-CONTEXT.md §12 RAM note: only one 4B model loaded at a time).
 * The LLM never sees the raw rules or receives the decision as something
 * to make — only as something already made, to phrase.
 */
export async function draftExplanation(
  reason: string,
  modelId?: string,
): Promise<string> {
  const id = modelId ?? (await loadExtractionModel());
  const run = completion({
    modelId: id,
    stream: false,
    // QWEN3_4B_INST is a thinking model — without this, contentText
    // includes the raw <think>...</think> reasoning block (found by
    // actually running it, not assumed). captureThinking splits it into
    // thinkingText separately so contentText is just the clean sentence.
    captureThinking: true,
    // See runExtraction — same context-accumulation issue, same fix.
    kvCache: false,
    generationParams: { predict: 512 },
    history: [
      { role: "system", content: EXPLANATION_SYSTEM_PROMPT },
      { role: "user", content: reason },
    ],
  });
  const result = await run.final;
  const text = result.contentText.trim();
  // Fall back to the raw reason if the model returns nothing usable —
  // never leave a receipt without an explanation.
  return text.length > 0 ? text : reason;
}
