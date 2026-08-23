import { Router } from "express";
import {
  answerChatQuery,
  syncWooCommerceToRag,
  syncReceiptsToRag,
} from "../lib/chatbot.js";

export const chatRouter = Router();

// POST /api/chat — { message: string } -> { answer, sources }
// answerChatQuery re-syncs receipts on every call (see chatbot.ts), so this
// always sees the latest uploads even without hitting /sync first.
chatRouter.post("/", async (req, res) => {
  const { message } = req.body ?? {};
  if (typeof message !== "string" || message.trim().length === 0) {
    res.status(400).json({ error: "message is required" });
    return;
  }
  try {
    const result = await answerChatQuery(message);
    res.json(result);
  } catch (error) {
    console.error("Chat pipeline failed:", error);
    res.status(502).json({ error: "Failed to answer — check server logs" });
  }
});

// POST /api/chat/sync — manually re-ingest both sources into RAG. Receipts
// re-sync automatically on every chat query too; this is mainly for a
// manual WooCommerce refresh. Two independent Promise.allSettled results —
// WooCommerce failing (e.g. no credentials configured) never blocks the
// receipts side from reporting success.
chatRouter.post("/sync", async (_req, res) => {
  const [woo, receipts] = await Promise.allSettled([
    syncWooCommerceToRag(),
    syncReceiptsToRag(),
  ]);
  if (woo.status === "rejected") {
    console.error("WooCommerce RAG sync failed:", woo.reason);
  }
  if (receipts.status === "rejected") {
    console.error("Receipts RAG sync failed:", receipts.reason);
  }
  res.json({
    woocommerce:
      woo.status === "fulfilled"
        ? woo.value
        : { error: "Failed to sync WooCommerce data — check server logs" },
    receipts:
      receipts.status === "fulfilled"
        ? receipts.value
        : { error: "Failed to sync receipts — check server logs" },
  });
});
