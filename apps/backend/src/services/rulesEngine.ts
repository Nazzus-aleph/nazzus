/**
 * Deterministic if/else rules engine — mirrors reglas_negocio.json from
 * CONTEXTO-PROYECTO.md. The LLM/OCR side (QVAC, per the team's real plan)
 * never decides the outcome; it only extracts data and drafts the
 * explanation sentence. This keeps the decision auditable and impossible to
 * hallucinate a threshold for.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import type { Decision, DecisionStatus, ExtractedData } from "../types/receipt.js";
import { draftExplanation } from "../lib/qvac.js";

interface ReglasNegocio {
  proveedores_autorizados: string[];
  limites_por_categoria: Record<string, number>;
}

const __dirname = dirname(fileURLToPath(import.meta.url));
const reglas: ReglasNegocio = JSON.parse(
  readFileSync(join(__dirname, "..", "data", "reglas_negocio.json"), "utf-8"),
);

const PROVEEDORES_AUTORIZADOS = new Set(reglas.proveedores_autorizados);
const LIMITES_POR_CATEGORIA: Record<string, number> =
  reglas.limites_por_categoria;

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
    extracted.proveedor === null ||
    extracted.monto === null ||
    extracted.categoria === null
  ) {
    return {
      status: "no_pude_leer",
      reason:
        "No se pudo extraer el proveedor y/o el monto con confianza suficiente — se marca para revisión manual en vez de forzar una decisión.",
    };
  }

  const { proveedor, monto, categoria } = extracted;
  const limite = LIMITES_POR_CATEGORIA[categoria];

  if (!PROVEEDORES_AUTORIZADOS.has(proveedor)) {
    return {
      status: "revisar",
      reason: `"${proveedor}" no está en la lista de proveedores autorizados — se recomienda revisión antes de aprobar.`,
    };
  }

  if (limite === undefined) {
    return {
      status: "revisar",
      reason: `La categoría "${categoria}" no tiene un límite definido en reglas_negocio.json — se recomienda revisión.`,
    };
  }

  if (monto > limite * 2) {
    return {
      status: "rechazado",
      reason: `El gasto de ${formatMonto(monto)} en ${categoria} supera el doble del límite (${formatMonto(limite)}) para esta categoría.`,
    };
  }

  if (monto > limite) {
    return {
      status: "revisar",
      reason: `El gasto de ${formatMonto(monto)} en ${categoria} supera el límite de ${formatMonto(limite)} para esta categoría, se recomienda revisión.`,
    };
  }

  return {
    status: "aprobado",
    reason: `"${proveedor}" es un proveedor autorizado y el monto de ${formatMonto(monto)} está dentro del límite de ${categoria} (${formatMonto(limite)}).`,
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

function formatMonto(monto: number): string {
  return `₡${monto.toLocaleString("es-CR")}`;
}
