/**
 * Mock stand-in for QVAC OCR + Text Generation extraction (the equivalent of
 * the team's agente_mock.py) — lets the upload flow be built and demoed
 * end-to-end before Juanpredev's real QVAC integration lands. Swap
 * `mockExtract` for a real OCR + text-gen call later; the rules engine and
 * everything downstream is already decoupled from where `extracted` comes
 * from.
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
      categoria: "envio_logistica",
      items: ["Envío express"],
    },
    extractionConfident: true,
  },
  {
    // revisar — monto supera el límite de su categoría
    extracted: {
      proveedor: "Meta Ads",
      fecha: new Date().toISOString().slice(0, 10),
      monto: 130000,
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
