/**
 * Fase 2 — structures raw OCR text into {proveedor,fecha,monto,categoria,
 * items} via QVAC Text Generation. This is the ONLY place the LLM touches
 * the decision pipeline — it extracts and (elsewhere) drafts the
 * explanation sentence; it never decides aprobado/revisar/rechazado, that's
 * rulesEngine.ts's job (§5, CONTEXTO-PROYECTO.md).
 *
 * Uses native structured output (responseFormat: json_schema) instead of
 * prompt-and-hope — llama.cpp enforces the schema via GBNF, so malformed
 * JSON is a model-crash case, not a routine one. Still retries once (per
 * the Fase 2 spec: "reintento simple, si falla → No pude leer con
 * confianza") for that edge.
 */
import {
  loadModel,
  unloadModel,
  completion,
  QWEN3_4B_INST_Q4_K_M,
} from "@qvac/sdk";
import type { ExtractedData } from "../types/receipt.js";

const EXTRACTION_SCHEMA = {
  type: "object",
  properties: {
    proveedor: { type: ["string", "null"] },
    fecha: { type: ["string", "null"] },
    monto: { type: ["number", "null"] },
    categoria: { type: ["string", "null"] },
    items: { type: "array", items: { type: "string" } },
  },
  required: ["proveedor", "fecha", "monto", "categoria", "items"],
};

const SYSTEM_PROMPT = `Sos un extractor de datos de comprobantes de gasto para un ecommerce.
Te doy el texto crudo (salida de OCR, puede tener errores) de un recibo o factura.
Devolvé SOLO el JSON con esta forma exacta:
{"proveedor": string|null, "fecha": string|null (formato YYYY-MM-DD), "monto": number|null, "categoria": string|null, "items": string[]}

Categorias validas para "categoria": mercaderia, envio_logistica, publicidad, comision_marketplace.

Si el texto no alcanza para determinar un campo con confianza razonable, usa null en ESE campo.
NUNCA inventes un proveedor, fecha o monto que no este claramente presente en el texto — es preferible null a un dato adivinado.`;

let cachedModelId: string | null = null;

export async function loadExtractionModel(): Promise<string> {
  if (cachedModelId) return cachedModelId;
  cachedModelId = await loadModel({ modelSrc: QWEN3_4B_INST_Q4_K_M });
  return cachedModelId;
}

export async function unloadExtractionModel(): Promise<void> {
  if (!cachedModelId) return;
  await unloadModel({ modelId: cachedModelId });
  cachedModelId = null;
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
        categoria: null,
        items: [],
      },
      extractionConfident: false,
      rawModelOutput: rawOutput,
    };
  }

  const extracted: ExtractedData = {
    proveedor: typeof parsed.proveedor === "string" ? parsed.proveedor : null,
    fecha: typeof parsed.fecha === "string" ? parsed.fecha : null,
    monto: typeof parsed.monto === "number" ? parsed.monto : null,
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
