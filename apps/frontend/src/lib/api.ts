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

// Chatbot — NOT part of the ReciboIA track submission (RAG is explicitly
// banned by CONTEXTO-PROYECTO.md § 3/§ 10). Separate feature, see
// .agents/context/project.md.
export interface ChatAnswer {
  answer: string;
  sources: Array<{ content: string; score: number }>;
}

// Local LLM inference on CPU can genuinely take minutes (RAG context +
// thinking model). Without an abort timeout, a slow response — or the dev
// backend restarting mid-request — leaves this fetch pending forever, which
// leaves the chat page's `sending` state stuck true and the input disabled
// with no error and no way to recover short of reloading the page. Found by
// actually hitting this, not assumed.
const CHAT_TIMEOUT_MS = 5 * 60 * 1000;

export async function sendChatMessage(message: string): Promise<ChatAnswer> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CHAT_TIMEOUT_MS);
  try {
    const res = await fetch(`${API_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`Failed to send message: ${res.status}`);
    return res.json();
  } finally {
    clearTimeout(timeout);
  }
}
