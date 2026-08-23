export type DecisionStatus =
  | "aprobado"
  | "revisar"
  | "rechazado"
  | "no_pude_leer";

export type Moneda = "CRC" | "USD";

export interface ExtractedData {
  proveedor: string | null;
  fecha: string | null;
  monto: number | null;
  /** Null only when monto is also null (see structureReceipt) — otherwise
   *  always resolved, defaulting to CRC when the receipt has no explicit
   *  currency indicator (this business's home currency). */
  moneda: Moneda | null;
  categoria: string | null;
  items: string[];
}

export interface Receipt {
  id: string;
  fileName: string;
  uploadedAt: string;
  extracted: ExtractedData;
  /** Whether extraction was complete/confident enough to run the rules engine. */
  extractionConfident: boolean;
}

export interface Decision {
  status: DecisionStatus;
  explanation: string;
}

export interface ReceiptWithDecision extends Receipt {
  decision: Decision;
}
