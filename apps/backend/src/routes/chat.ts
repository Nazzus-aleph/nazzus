import { Router } from "express";
import { answerChatQuery, syncWooCommerceToRag } from "../lib/chatbot.js";

export const chatRouter = Router();

// POST /api/chat — { message: string } -> { answer, sources }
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

// POST /api/chat/sync — manually re-ingest WooCommerce data into RAG.
// Also runs once automatically at server startup (index.ts).
chatRouter.post("/sync", async (_req, res) => {
  try {
    const result = await syncWooCommerceToRag();
    res.json(result);
  } catch (error) {
    console.error("RAG sync failed:", error);
    res.status(502).json({ error: "Failed to sync WooCommerce data" });
  }
});
