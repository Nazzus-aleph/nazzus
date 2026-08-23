import { Router } from "express";
import multer from "multer";
import {
  addReceipt,
  addReceiptWithDecision,
  getReceipt,
  listReceipts,
} from "../services/receiptsService.js";
import { processReceiptUpload } from "../services/receiptPipeline.js";

export const receiptsRouter = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

// GET /api/receipts — list, for the dashboard's decision panel + stats
receiptsRouter.get("/", (_req, res) => {
  res.json(listReceipts());
});

// GET /api/receipts/:id — single receipt detail view
receiptsRouter.get("/:id", (req, res) => {
  const receipt = getReceipt(req.params.id);
  if (!receipt) {
    res.status(404).json({ error: "Receipt not found" });
    return;
  }
  res.json(receipt);
});

// POST /api/receipts — accepts already-extracted data (from QVAC OCR +
// text generation, once wired up) and runs it through the rules engine.
// This endpoint never calls an LLM itself — see rulesEngine.ts.
receiptsRouter.post("/", (req, res) => {
  const { fileName, extracted, extractionConfident } = req.body ?? {};
  if (typeof fileName !== "string" || typeof extracted !== "object") {
    res.status(400).json({ error: "fileName and extracted are required" });
    return;
  }
  const receipt = addReceipt(
    fileName,
    extracted,
    Boolean(extractionConfident),
  );
  res.status(201).json(receipt);
});

// POST /api/receipts/upload — accepts a real file upload (photo/PDF of a
// receipt) from the web form. Runs the real pipeline: QVAC OCR -> QVAC
// Text Generation (structure) -> rules engine -> QVAC Text Generation
// (explanation) — see receiptPipeline.ts. Models must be warmed up at
// server startup (index.ts) or this is very slow on the first call.
receiptsRouter.post("/upload", upload.single("file"), async (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: "file is required" });
    return;
  }
  try {
    const receipt = await processReceiptUpload(
      req.file.buffer,
      req.file.originalname,
    );
    res.status(201).json(receipt);
  } catch (error) {
    // Pipeline failure (model crash, OCR error, etc.) — never fake a
    // result. Same "flags uncertainty" contract as a low-confidence OCR
    // read: mark it unreadable rather than 500 the whole upload.
    console.error("Receipt pipeline failed:", error);
    const receipt = addReceiptWithDecision(
      req.file.originalname,
      {
        proveedor: null,
        fecha: null,
        monto: null,
        moneda: null,
        categoria: null,
        items: [],
      },
      false,
      {
        status: "no_pude_leer",
        explanation:
          "Falló el procesamiento del recibo (error técnico) — se marca para revisión manual.",
      },
    );
    res.status(201).json(receipt);
  }
});
