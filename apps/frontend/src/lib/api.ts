import type { ReceiptWithDecision } from "@/types/receipt";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export async function getReceipts(): Promise<ReceiptWithDecision[]> {
  const res = await fetch(`${API_URL}/api/receipts`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to load receipts: ${res.status}`);
  return res.json();
}

export async function getReceipt(
  id: string,
): Promise<ReceiptWithDecision | null> {
  const res = await fetch(`${API_URL}/api/receipts/${id}`, {
    cache: "no-store",
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Failed to load receipt: ${res.status}`);
  return res.json();
}

export async function uploadReceipt(
  file: File,
): Promise<ReceiptWithDecision> {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(`${API_URL}/api/receipts/upload`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) throw new Error(`Failed to upload receipt: ${res.status}`);
  return res.json();
}
