import cors from "cors";
import express from "express";
import { receiptsRouter } from "./routes/receipts.js";
import { pedidosRouter } from "./routes/pedidos.js";
import { warmUpModels } from "./services/receiptPipeline.js";

const app = express();
const port = process.env.PORT ?? 4000;

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/receipts", receiptsRouter);
app.use("/api/pedidos", pedidosRouter);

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
});
