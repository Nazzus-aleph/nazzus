export type DecisionStatus =
  | "approved"
  | "review"
  | "rejected"
  | "unreadable";

export type Currency = "CRC" | "USD";

export interface ExtractedData {
  vendor: string | null;
  date: string | null;
  amount: number | null;
  /** Null only when amount is also null (see structureReceipt) — otherwise
   *  always resolved, defaulting to CRC when the receipt has no explicit
   *  currency indicator (this business's home currency). */
  currency: Currency | null;
  category: string | null;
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
