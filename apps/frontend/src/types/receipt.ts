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
  currency: Currency | null;
  category: string | null;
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
