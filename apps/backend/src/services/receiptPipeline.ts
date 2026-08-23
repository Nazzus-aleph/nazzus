/**
 * Fase 5 — wires the real pipeline together: QVAC OCR -> QVAC Text
 * Generation (structure) -> rules engine -> QVAC Text Generation (explain).
 * This is the only place all four pieces (lib/qvac.ts + rulesEngine.ts +
 * receiptsService.ts) meet — kept separate from both so neither has to
 * import the other (rulesEngine.ts already imports draftExplanation from
 * lib/qvac.ts; this file importing rulesEngine.ts would create a cycle).
 */
import { runOcr, loadOcrModel, structureReceipt, loadExtractionModel } from "../lib/qvac.js";
import { evaluateReceiptWithExplanation } from "./rulesEngine.js";
import { addReceiptWithDecision } from "./receiptsService.js";
import type { ReceiptWithDecision } from "../types/receipt.js";

/**
 * Preloads both QVAC models (OCR + LLM) so the first real upload isn't the
 * one paying for model load / first-download latency. Call once at server
 * startup — see index.ts.
 */
export async function warmUpModels(): Promise<void> {
  await Promise.all([loadOcrModel(), loadExtractionModel()]);
}

/**
 * Runs a receipt image through the full pipeline and stores the result.
 * `image` is the raw uploaded buffer — see lib/qvac.ts runOcr for accepted
 * shapes (Buffer or file path).
 */
export async function processReceiptUpload(
  image: Buffer,
  fileName: string,
): Promise<ReceiptWithDecision> {
  const rawText = await runOcr(image);
  const { extracted, extractionConfident } = await structureReceipt(rawText);
  const decision = await evaluateReceiptWithExplanation(
    extracted,
    extractionConfident,
  );
  return addReceiptWithDecision(fileName, extracted, extractionConfident, decision);
}
