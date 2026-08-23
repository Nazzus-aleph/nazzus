/**
 * QVAC Text Generation, used two ways — both non-decisional:
 *  - Fase 2: structures raw OCR text into {proveedor,fecha,monto,categoria,
 *    items}, via native structured output (responseFormat: json_schema —
 *    llama.cpp enforces the schema via GBNF, so malformed JSON is a
 *    model-crash case, not a routine one; still retries once per the Fase 2
 *    spec for that edge).
 *  - Fase 3: rewords a rules-engine decision into a natural-language
 *    explanation sentence (draftExplanation).
 * The LLM never decides aprobado/revisar/rechazado — that's
 * rulesEngine.ts's job (§5, CONTEXTO-PROYECTO.md). Both uses share one
 * cached model (loadExtractionModel) — only one 4B model loaded at a time,
 * per the RAM budget in §12.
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
    proveedor: { type: ["string", "null"] },
    fecha: { type: ["string", "null"] },
    monto: { type: ["number", "null"] },
    moneda: { type: ["string", "null"] },
    categoria: { type: ["string", "null"] },
    items: { type: "array", items: { type: "string" } },
  },
  required: ["proveedor", "fecha", "monto", "moneda", "categoria", "items"],
};

const SYSTEM_PROMPT = `Sos un extractor de datos de comprobantes de gasto para un ecommerce costarricense.
Te doy el texto crudo (salida de OCR, puede tener errores) de un recibo o factura.
Devolvé SOLO el JSON con esta forma exacta:
{"proveedor": string|null, "fecha": string|null (formato YYYY-MM-DD), "monto": number|null, "moneda": "CRC"|"USD"|null, "categoria": string|null, "items": string[]}

Categorias validas para "categoria": mercaderia, envio_logistica, publicidad, comision_marketplace.

Para "moneda": "USD" si el texto tiene "$", "USD", "dolares" o similar; "CRC" si tiene "₡", "CRC", "colones"; si el recibo no indica moneda explicitamente, asumi "CRC" (moneda local del negocio) en vez de null.
"monto" es siempre el numero puro en la moneda que identificaste, sin simbolos ni separadores de miles.

Si el texto no alcanza para determinar proveedor, fecha, monto o categoria con confianza razonable, usa null en ESE campo.
NUNCA inventes un proveedor, fecha o monto que no este claramente presente en el texto — es preferible null a un dato adivinado.`;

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
 * the same shape the Fase 1/2/3 test scripts fed to the extraction model.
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
 * the same gate rulesEngine.ts checks (proveedor/monto/categoria all
 * present) — kept in sync deliberately so "No pude leer con confianza" means
 * the same thing everywhere in the pipeline.
 */
export async function structureReceipt(
  ocrText: string,
  modelId?: string,
): Promise<StructureResult> {
  const id = modelId ?? (await loadExtractionModel());

  let rawOutput = await runExtraction(id, ocrText);
  let parsed = tryParse(rawOutput);

  if (!parsed) {
    // Simple retry, per the Fase 2 spec — a second constrained-output pass
    // is cheap and covers the rare case where generation still slipped.
    rawOutput = await runExtraction(id, ocrText);
    parsed = tryParse(rawOutput);
  }

  if (!parsed) {
    return {
      extracted: {
        proveedor: null,
        fecha: null,
        monto: null,
        moneda: null,
        categoria: null,
        items: [],
      },
      extractionConfident: false,
      rawModelOutput: rawOutput,
    };
  }

  const monto = typeof parsed.monto === "number" ? parsed.monto : null;
  const extracted: ExtractedData = {
    proveedor: typeof parsed.proveedor === "string" ? parsed.proveedor : null,
    fecha: typeof parsed.fecha === "string" ? parsed.fecha : null,
    monto,
    // Model was told to default to "CRC" over null, but never trust that
    // blindly — anything that isn't literally "USD" resolves to "CRC" here
    // too, and there's no currency to speak of once monto itself is null.
    moneda: monto === null ? null : parsed.moneda === "USD" ? "USD" : "CRC",
    categoria: typeof parsed.categoria === "string" ? parsed.categoria : null,
    items: Array.isArray(parsed.items)
      ? parsed.items.filter((i): i is string => typeof i === "string")
      : [],
  };

  const extractionConfident =
    extracted.proveedor !== null &&
    extracted.monto !== null &&
    extracted.categoria !== null;

  return { extracted, extractionConfident, rawModelOutput: rawOutput };
}

const EXPLANATION_SYSTEM_PROMPT = `Sos un redactor de explicaciones para un sistema de aprobación de gastos de un ecommerce.
Te doy un hecho ya decidido por código (una regla de negocio, no vos) — tu única tarea es
reescribirlo como UNA sola frase clara en español, que una persona pueda validar en 5 segundos.

Reglas:
- Una sola frase. Sin preámbulo, sin "claro", sin explicar que sos una IA.
- No agregues datos que no estén en el hecho que te paso.
- No cambies el resultado ni sugieras uno distinto — solo lo redactás mejor.`;

/**
 * Rewords a rules-engine `reason` (a plain-code fact) into one natural
 * sentence — reuses the extraction model (same 4B budget, per
 * CONTEXTO-PROYECTO.md §12 RAM note: only one 4B model loaded at a time).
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
