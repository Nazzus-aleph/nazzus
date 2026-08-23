import { Router } from "express";
import multer from "multer";
import {
  addReceipt,
  getReceipt,
  listReceipts,
} from "../services/receiptsService.js";
import { mockExtract } from "../services/mockExtractor.js";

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
// receipt) from the web form. Extraction is mocked (mockExtractor.ts,
// standing in for QVAC OCR + text generation) until Juanpredev's real
// integration lands; the decision itself still goes through the same
// deterministic rules engine as every other receipt.
receiptsRouter.post("/upload", upload.single("file"), (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: "file is required" });
    return;
  }
  const { extracted, extractionConfident } = mockExtract(
    req.file.originalname,
  );
  const receipt = addReceipt(
    req.file.originalname,
    extracted,
    extractionConfident,
  );
  res.status(201).json(receipt);
});
