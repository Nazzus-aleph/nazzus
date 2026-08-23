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
  moneda: Moneda | null;
  categoria: string | null;
  items: string[];
}

export interface Decision {
  status: DecisionStatus;
  explanation: string;
}

export interface ReceiptWithDecision {
  id: string;
  fileName: string;
  uploadedAt: string;
  extracted: ExtractedData;
  extractionConfident: boolean;
  decision: Decision;
}
