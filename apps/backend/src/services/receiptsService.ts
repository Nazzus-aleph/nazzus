/**
 * In-memory mock store — stands in for the QVAC OCR/extraction output while
 * the dashboard is developed against this stack. Seeded with the 5 test
 * cases required by CONTEXTO-PROYECTO.md § 8 (including one low-confidence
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
    "factura-mayorista-001.pdf",
    {
      proveedor: "Proveedor Mayorista XYZ",
      fecha: "2026-08-10",
      monto: 320000,
      moneda: "CRC",
      categoria: "mercaderia",
      items: ["Camisetas x200", "Envío interno"],
    },
    true,
    "2026-08-10T09:12:00.000Z",
  ),
  makeReceipt(
    "comprobante-envio-014.jpg",
    {
      proveedor: "Correo Nacional",
      fecha: "2026-08-11",
      monto: 68000,
      moneda: "CRC",
      categoria: "envio_logistica",
      items: ["Envío nacional x30 paquetes"],
    },
    true,
    "2026-08-11T14:03:00.000Z",
  ),
  makeReceipt(
    "meta-ads-agosto.png",
    {
      // USD on purpose — Meta Ads bills in dollars in real life, and this is
      // the one mock entry that demos moneda !== "CRC" on the dashboard.
      // 125 USD ~= 65,000 CRC at the configured tipo_cambio_usd_crc, so it
      // still lands "aprobado" like the original CRC-only version did.
      proveedor: "Meta Ads",
      fecha: "2026-08-12",
      monto: 125,
      moneda: "USD",
      categoria: "publicidad",
      items: ["Campaña conversiones agosto"],
    },
    true,
    "2026-08-12T08:45:00.000Z",
  ),
  makeReceipt(
    "comision-meli-julio.pdf",
    {
      proveedor: "Mercado Libre - Comisiones",
      fecha: "2026-08-05",
      monto: 45000,
      moneda: "CRC",
      categoria: "comision_marketplace",
      items: ["Comisión ventas julio"],
    },
    true,
    "2026-08-05T11:30:00.000Z",
  ),
  makeReceipt(
    "recibo-borroso-020.jpg",
    {
      proveedor: null,
      fecha: null,
      monto: null,
      moneda: null,
      categoria: null,
      items: [],
    },
    false,
    "2026-08-13T16:20:00.000Z",
  ),
  // Sixth case, beyond the doc's minimum 5 — covers "rechazado" (>2x
  // límite) so the dashboard demo shows all 4 decision states.
  makeReceipt(
    "google-ads-campana-grande.pdf",
    {
      proveedor: "Google Ads",
      fecha: "2026-08-14",
      monto: 250000,
      moneda: "CRC",
      categoria: "publicidad",
      items: ["Campaña de branding Q3"],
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
