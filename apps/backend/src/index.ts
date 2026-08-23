import cors from "cors";
import express from "express";
import { receiptsRouter } from "./routes/receipts.js";
import { pedidosRouter } from "./routes/pedidos.js";
import { chatRouter } from "./routes/chat.js";
import { warmUpModels } from "./services/receiptPipeline.js";
import { syncWooCommerceToRag, syncReceiptsToRag } from "./lib/chatbot.js";

const app = express();
const port = process.env.PORT ?? 4000;

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/receipts", receiptsRouter);
app.use("/api/pedidos", pedidosRouter);
app.use("/api/chat", chatRouter);

app.listen(port, () => {
  console.log(`nazzus backend listening on http://localhost:${port}`);
  // Load QVAC models after the server is already accepting requests —
  // /health responds immediately; /api/receipts/upload is slow until this
  // resolves (first-run also pays for the model download).
  console.log("▸ Warming up QVAC models (OCR + text generation)...");
  warmUpModels()
    .then(() => console.log("▸ QVAC models ready."))
    .catch((error) => {
      console.error("✖ QVAC model warm-up failed:", error);
      console.error(
        "  /api/receipts/upload will retry loading on first request.",
      );
    });

  // Chatbot (not part of the ReciboIA track submission — see chatbot.ts).
  // Two independent syncs: receipts need zero external config and are the
  // primary use case; WooCommerce is additive when credentials exist. One
  // failing (typically WooCommerce, no .env.local) never blocks the other —
  // the chat stays useful for receipt questions either way.
  console.log("▸ Syncing recibos into RAG (chatbot)...");
  syncReceiptsToRag()
    .then(({ receiptsIngested }) =>
      console.log(`▸ RAG listo: ${receiptsIngested} recibos indexados.`),
    )
    .catch((error) => {
      console.error("✖ Sync de recibos a RAG falló:", error);
      console.error("  /api/chat reintentará en la primera consulta.");
    });

  console.log("▸ Syncing WooCommerce data into RAG (chatbot)...");
  syncWooCommerceToRag()
    .then(({ productsIngested, ordersIngested }) =>
      console.log(
        `▸ RAG listo: ${productsIngested} productos, ${ordersIngested} pedidos de WooCommerce.`,
      ),
    )
    .catch((error) => {
      console.error(
        "✖ Sync de WooCommerce a RAG falló (el chat de recibos sigue funcionando igual):",
        error,
      );
      console.error("  /api/chat/sync reintentará WooCommerce manualmente.");
    });
});
