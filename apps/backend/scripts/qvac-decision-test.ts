/**
 * Full pipeline test: OCR -> structure -> rules engine -> LLM-drafted
 * explanation, over the 5 test receipts. Confirms all 4 decision states are
 * reachable and explanations read like the doc's example ("The ₡65,000
 * expense on advertising exceeds the ₡50,000 monthly limit for this
 * category, review is recommended."). Writes fixtures/decision-results.md.
 * Run with `npm run qvac:decision-test` from apps/backend.
 */
import { loadModel, unloadModel, ocr, close, OCR_LATIN } from "@qvac/sdk";
import { readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  loadExtractionModel,
  unloadExtractionModel,
  structureReceipt,
} from "../src/lib/qvac.js";
import { evaluateReceiptWithExplanation } from "../src/services/rulesEngine.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const receiptsDir = path.join(__dirname, "..", "fixtures", "receipts");
const outPath = path.join(__dirname, "..", "fixtures", "decision-results.md");

async function main() {
  const files = readdirSync(receiptsDir)
    .filter((f) => f.endsWith(".png"))
    .sort();

  console.log("▸ Loading OCR model...");
  const ocrModelId = await loadModel({
    modelSrc: OCR_LATIN,
    modelConfig: {
      langList: ["en"],
      magRatio: 1.5,
      defaultRotationAngles: [90, 180, 270],
      contrastRetry: true,
      lowConfidenceThreshold: 0.5,
      recognizerBatchSize: 1,
    },
  });

  console.log("▸ Loading extraction/explanation model...");
  const llmModelId = await loadExtractionModel();

  const results: string[] = [
    "# QVAC full pipeline — OCR + rules + explanation",
    "",
    `Generated: ${new Date().toISOString()}`,
    "",
  ];
  const statusesSeen = new Set<string>();

  for (const file of files) {
    const imagePath = path.join(receiptsDir, file);
    console.log(`\n▸ Processing: ${file}`);

    const { blocks } = ocr({
      modelId: ocrModelId,
      image: imagePath,
      options: { paragraph: false },
    });
    const rawText = (await blocks).map((b) => b.text).join("\n");

    const { extracted, extractionConfident } = await structureReceipt(
      rawText,
      llmModelId,
    );
    const decision = await evaluateReceiptWithExplanation(
      extracted,
      extractionConfident,
      llmModelId,
    );

    statusesSeen.add(decision.status);
    console.log(`  status: ${decision.status}`);
    console.log(`  explanation: ${decision.explanation}`);

    results.push(
      `## ${file}`,
      "",
      `**Extracted:** \`${JSON.stringify(extracted)}\``,
      `**extractionConfident:** ${extractionConfident}`,
      "",
      `**Status:** ${decision.status}`,
      `**Explanation (LLM):** ${decision.explanation}`,
      "",
    );
  }

  results.push(
    "---",
    "",
    `**States reached: ${[...statusesSeen].sort().join(", ")} (${statusesSeen.size}/4)**`,
  );

  writeFileSync(outPath, results.join("\n"));
  console.log(`\n▸ Written: ${outPath}`);
  console.log(`▸ States reached: ${[...statusesSeen].sort().join(", ")}`);

  await unloadModel({ modelId: ocrModelId });
  await unloadExtractionModel();
  process.exit(0);
}

main().catch(async (error) => {
  console.error("✖ QVAC decision test failed:", error);
  await close();
  process.exit(1);
});
