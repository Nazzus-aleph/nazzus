/**
 * Fase 2 — full pipeline test: OCR -> structure into JSON, over the 5 test
 * receipts from Fase 1. Writes fixtures/structured-results.md. Run with
 * `npm run qvac:structure-test` from apps/backend.
 */
import {
  loadModel,
  unloadModel,
  ocr,
  close,
  OCR_LATIN,
} from "@qvac/sdk";
import { readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  loadExtractionModel,
  unloadExtractionModel,
  structureReceipt,
} from "../src/lib/qvac.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const receiptsDir = path.join(__dirname, "..", "fixtures", "receipts");
const outPath = path.join(__dirname, "..", "fixtures", "structured-results.md");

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

  console.log("▸ Loading extraction model (QWEN3_4B_INST_Q4_K_M)...");
  const extractionModelId = await loadExtractionModel();

  const results: string[] = [
    "# QVAC OCR + estructuración — resultados (Fase 2)",
    "",
    `Generado: ${new Date().toISOString()}`,
    "",
  ];

  let successCount = 0;

  for (const file of files) {
    const imagePath = path.join(receiptsDir, file);
    console.log(`\n▸ Procesando: ${file}`);

    const { blocks } = ocr({
      modelId: ocrModelId,
      image: imagePath,
      options: { paragraph: false },
    });
    const ocrBlocks = await blocks;
    const rawText = ocrBlocks.map((b) => b.text).join("\n");

    const { extracted, extractionConfident, rawModelOutput } =
      await structureReceipt(rawText, extractionModelId);

    if (extractionConfident) successCount++;

    console.log(`  extractionConfident: ${extractionConfident}`);
    console.log(`  extracted:`, extracted);

    results.push(
      `## ${file}`,
      "",
      "**OCR raw text:**",
      "```",
      rawText,
      "```",
      "",
      "**Structured output (model raw JSON):**",
      "```json",
      rawModelOutput,
      "```",
      "",
      `**extractionConfident:** ${extractionConfident}`,
      "",
    );
  }

  results.push(
    "---",
    "",
    `**Tasa de éxito: ${successCount}/${files.length} extraídos con confianza.**`,
  );

  writeFileSync(outPath, results.join("\n"));
  console.log(`\n▸ Written: ${outPath}`);
  console.log(`▸ Tasa de éxito: ${successCount}/${files.length}`);

  await unloadModel({ modelId: ocrModelId });
  await unloadExtractionModel();
  process.exit(0);
}

main().catch(async (error) => {
  console.error("✖ QVAC structure test failed:", error);
  await close();
  process.exit(1);
});
