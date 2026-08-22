import { Router } from "express";
import {
  addReceipt,
  getReceipt,
  listReceipts,
} from "../services/receiptsService.js";

export const receiptsRouter = Router();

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
