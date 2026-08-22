/**
 * Fase 1 — runs QVAC OCR over the 5 test receipts (fixtures/receipts/) and
 * writes raw output to fixtures/ocr-results.md, per CONTEXTO-PROYECTO.md §8
 * ("documentar el output crudo"). Run with `npm run qvac:ocr-test` from
 * apps/backend.
 */
import { loadModel, ocr, unloadModel, close, OCR_LATIN } from "@qvac/sdk";
import { readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const receiptsDir = path.join(__dirname, "..", "fixtures", "receipts");
const outPath = path.join(__dirname, "..", "fixtures", "ocr-results.md");

async function main() {
  const files = readdirSync(receiptsDir)
    .filter((f) => f.endsWith(".png"))
    .sort();

  console.log("▸ Loading OCR model (OCR_LATIN)...");
  const modelId = await loadModel({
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
  console.log(`▸ Model loaded. Model ID: ${modelId}`);

  const results: string[] = [
    "# QVAC OCR — resultados crudos (Fase 1)",
    "",
    `Modelo: OCR_LATIN. Generado: ${new Date().toISOString()}`,
    "",
  ];

  for (const file of files) {
    const imagePath = path.join(receiptsDir, file);
    console.log(`\n▸ OCR: ${file}`);
    const start = Date.now();
    const { blocks } = ocr({
      modelId,
      image: imagePath,
      options: { paragraph: false },
    });
    const result = await blocks;
    const elapsedMs = Date.now() - start;

    results.push(`## ${file}`, "", `Tiempo: ${elapsedMs}ms`, "");
    if (result.length === 0) {
      results.push("_(sin bloques detectados)_", "");
    } else {
      results.push("```");
      for (const block of result) {
        const conf =
          block.confidence !== undefined
            ? ` (confidence: ${block.confidence.toFixed(2)})`
            : "";
        results.push(`${block.text}${conf}`);
        console.log(`  ${block.text}${conf}`);
      }
      results.push("```", "");
    }
  }

  writeFileSync(outPath, results.join("\n"));
  console.log(`\n▸ Written: ${outPath}`);

  await unloadModel({ modelId });
  process.exit(0);
}

main().catch(async (error) => {
  console.error("✖ QVAC OCR test failed:", error);
  await close();
  process.exit(1);
});
