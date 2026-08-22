export type DecisionStatus =
  | "aprobado"
  | "revisar"
  | "rechazado"
  | "no_pude_leer";

export interface ExtractedData {
  proveedor: string | null;
  fecha: string | null;
  monto: number | null;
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
