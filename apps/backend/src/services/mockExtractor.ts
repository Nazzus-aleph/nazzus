/**
 * Mock stand-in for QVAC OCR + Text Generation extraction (the equivalent of
 * the team's agente_mock.py). No longer wired into routes/receipts.ts as of
 * Fase 5 — POST /api/receipts/upload calls the real pipeline
 * (receiptPipeline.ts) instead. Kept in the repo on purpose as a documented
 * fallback: if QVAC fails to load on a laptop during the actual demo (see
 * CONTEXTO-PROYECTO.md § 9's "corte de emergencia" culture), swap
 * `processReceiptUpload` back for `mockExtract` in the upload route rather
 * than debugging live.
 *
 * Scenarios rotate on every call (module-level counter), so uploading
 * several receipts in a row cycles through all 4 decision states without
 * needing different filenames — handy for demoing. A filename containing
 * "borroso"/"blur" always forces the low-confidence case on purpose, for
 * testing that state specifically.
 */
import type { ExtractedData } from "../types/receipt.js";

interface MockExtraction {
  extracted: ExtractedData;
  extractionConfident: boolean;
}

const LOW_CONFIDENCE: MockExtraction = {
  extracted: {
    proveedor: null,
    fecha: null,
    monto: null,
    moneda: null,
    categoria: null,
    items: [],
  },
  extractionConfident: false,
};

// One scenario per decision state the rules engine can produce, so cycling
// through uploads shows all 4 states — mirrors CONTEXTO-PROYECTO.md § 6/§ 7.
const SCENARIOS: MockExtraction[] = [
  {
    // aprobado
    extracted: {
      proveedor: "Proveedor Mayorista XYZ",
      fecha: new Date().toISOString().slice(0, 10),
      monto: 280000,
      moneda: "CRC",
      categoria: "mercaderia",
      items: ["Mercadería surtida"],
    },
    extractionConfident: true,
  },
  {
    // revisar — proveedor no autorizado
    extracted: {
      proveedor: "Proveedor Desconocido S.A.",
      fecha: new Date().toISOString().slice(0, 10),
      monto: 40000,
      moneda: "CRC",
      categoria: "envio_logistica",
      items: ["Envío express"],
    },
    extractionConfident: true,
  },
  {
    // revisar — monto en USD que, convertido, supera el límite de su
    // categoría (demo del camino de conversión de moneda, no solo CRC)
    extracted: {
      proveedor: "Meta Ads",
      fecha: new Date().toISOString().slice(0, 10),
      monto: 250,
      moneda: "USD",
      categoria: "publicidad",
      items: ["Campaña de alcance"],
    },
    extractionConfident: true,
  },
  {
    // rechazado — monto supera 2x el límite
    extracted: {
      proveedor: "Mercado Libre - Comisiones",
      fecha: new Date().toISOString().slice(0, 10),
      monto: 200000,
      moneda: "CRC",
      categoria: "comision_marketplace",
      items: ["Comisión ventas del mes"],
    },
    extractionConfident: true,
  },
  LOW_CONFIDENCE,
];

let nextScenarioIndex = 0;

export function mockExtract(fileName: string): MockExtraction {
  const lower = fileName.toLowerCase();
  if (lower.includes("borroso") || lower.includes("blur")) {
    return LOW_CONFIDENCE;
  }
  const scenario = SCENARIOS[nextScenarioIndex];
  nextScenarioIndex = (nextScenarioIndex + 1) % SCENARIOS.length;
  return scenario;
}
