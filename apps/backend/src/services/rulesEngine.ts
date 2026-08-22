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
import type { Decision, ExtractedData } from "../types/receipt.js";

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

export function evaluateReceipt(
  extracted: ExtractedData,
  extractionConfident: boolean,
): Decision {
  if (
    !extractionConfident ||
    extracted.proveedor === null ||
    extracted.monto === null ||
    extracted.categoria === null
  ) {
    return {
      status: "no_pude_leer",
      explanation:
        "No se pudo extraer el proveedor y/o el monto con confianza suficiente — se marca para revisión manual en vez de forzar una decisión.",
    };
  }

  const { proveedor, monto, categoria } = extracted;
  const limite = LIMITES_POR_CATEGORIA[categoria];

  if (!PROVEEDORES_AUTORIZADOS.has(proveedor)) {
    return {
      status: "revisar",
      explanation: `"${proveedor}" no está en la lista de proveedores autorizados — se recomienda revisión antes de aprobar.`,
    };
  }

  if (limite === undefined) {
    return {
      status: "revisar",
      explanation: `La categoría "${categoria}" no tiene un límite definido en reglas_negocio.json — se recomienda revisión.`,
    };
  }

  if (monto > limite * 2) {
    return {
      status: "rechazado",
      explanation: `El gasto de ${formatMonto(monto)} en ${categoria} supera el doble del límite (${formatMonto(limite)}) para esta categoría.`,
    };
  }

  if (monto > limite) {
    return {
      status: "revisar",
      explanation: `El gasto de ${formatMonto(monto)} en ${categoria} supera el límite de ${formatMonto(limite)} para esta categoría, se recomienda revisión.`,
    };
  }

  return {
    status: "aprobado",
    explanation: `"${proveedor}" es un proveedor autorizado y el monto de ${formatMonto(monto)} está dentro del límite de ${categoria} (${formatMonto(limite)}).`,
  };
}

function formatMonto(monto: number): string {
  return `₡${monto.toLocaleString("es-CR")}`;
}
