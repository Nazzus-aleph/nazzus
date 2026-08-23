/**
 * Fase 2 — runs QVAC OCR over the 5 test receipts (fixtures/receipts/, from
 * Fase 1) and feeds each one's raw OCR text into QVAC Text Generation to
 * structure it into {proveedor, fecha, monto, categoria, items}, matching
 * ExtractedData (src/types/receipt.ts). The LLM only extracts — it never
 * decides anything, per the team's rules-engine design (rulesEngine.ts).
 * Writes results to fixtures/extraction-results.md, same "document the raw
 * output" approach Fase 1 used for ocr-results.md.
 *
 * Uses responseFormat: json_schema (GBNF-constrained decoding) instead of
 * prompting-and-hoping, so the output is always valid JSON matching the
 * shape below — no markdown-fence stripping or retry-on-parse-failure needed.
 *
 * Run with `npm run qvac:extract-test` from apps/backend.
 */
import {
  loadModel,
  ocr,
  completion,
  unloadModel,
  close,
  OCR_LATIN,
  QWEN3_4B_INST_Q4_K_M,
} from "@qvac/sdk";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const receiptsDir = path.join(__dirname, "..", "fixtures", "receipts");
const outPath = path.join(
  __dirname,
  "..",
  "fixtures",
  "extraction-results.md",
);
const reglasPath = path.join(
  __dirname,
  "..",
  "src",
  "data",
  "reglas_negocio.json",
);

// Same threshold Fase 1 used for the OCR model's own lowConfidenceThreshold
// — reused here as the bar for extractionConfident.
const OCR_LOW_CONFIDENCE_THRESHOLD = 0.5;

interface ExtractedData {
  proveedor: string | null;
  fecha: string | null;
  monto: number | null;
  categoria: string | null;
  items: string[];
}

const { limites_por_categoria } = JSON.parse(
  readFileSync(reglasPath, "utf-8"),
) as { limites_por_categoria: Record<string, number> };
const categorias = Object.keys(limites_por_categoria);

// anyOf[type, null] rather than type:["string","null"] — more conservative
// shape for llama.cpp's json-schema-to-grammar conversion.
const extractionSchema = {
  type: "object",
  properties: {
    proveedor: {
      anyOf: [{ type: "string" }, { type: "null" }],
      description: "Nombre del proveedor/comercio/emisor del recibo.",
    },
    fecha: {
      anyOf: [{ type: "string" }, { type: "null" }],
      description: "Fecha del recibo en formato YYYY-MM-DD.",
    },
    monto: {
      anyOf: [{ type: "number" }, { type: "null" }],
      description:
        "Monto total del recibo, en colones (CRC), sin separadores de miles ni símbolo de moneda.",
    },
    categoria: {
      anyOf: [{ type: "string", enum: categorias }, { type: "null" }],
    },
    items: {
      type: "array",
      items: { type: "string" },
      description: "Conceptos/ítems breves del recibo.",
    },
  },
  required: ["proveedor", "fecha", "monto", "categoria", "items"],
};

const SYSTEM_PROMPT = `Sos un extractor de datos de recibos/facturas para un sistema de control de gastos. Vas a recibir texto crudo de OCR (puede tener errores de reconocimiento, palabras sueltas, texto desordenado). Extraé SOLO los campos pedidos, en JSON.

Categorías válidas: ${categorias.join(", ")}.

Reglas:
- No inventes datos. Si un campo no se puede determinar con confianza a partir del texto, usá null.
- "monto" es el total en colones (CRC), como número, sin separadores de miles.
- "categoria" tiene que ser exactamente una de las categorías válidas, o null si ninguna aplica.
- "items" es una lista breve de conceptos/ítems si aparecen en el texto; lista vacía si no hay ninguno claro.`;

async function extractFromOcrText(
  modelId: string,
  ocrText: string,
): Promise<ExtractedData> {
  const run = completion({
    modelId,
    history: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: `Texto OCR crudo del recibo:\n\n${ocrText}` },
    ],
    stream: false,
    responseFormat: {
      type: "json_schema",
      json_schema: { name: "extracted_receipt", schema: extractionSchema },
    },
  });
  const { contentText } = await run.final;
  return JSON.parse(contentText) as ExtractedData;
}

async function main() {
  const files = readdirSync(receiptsDir)
    .filter((f) => f.endsWith(".png"))
    .sort();

  console.log("▸ Loading OCR model (OCR_LATIN)...");
  const ocrModelId = await loadModel({
    modelSrc: OCR_LATIN,
    modelConfig: {
      langList: ["en"],
      magRatio: 1.5,
      defaultRotationAngles: [90, 180, 270],
      contrastRetry: true,
      lowConfidenceThreshold: OCR_LOW_CONFIDENCE_THRESHOLD,
      recognizerBatchSize: 1,
    },
  });
  console.log(`▸ OCR model loaded. Model ID: ${ocrModelId}`);

  const ocrByFile = new Map<string, { text: string; avgConfidence: number }>();

  for (const file of files) {
    const imagePath = path.join(receiptsDir, file);
    console.log(`\n▸ OCR: ${file}`);
    const { blocks } = ocr({
      modelId: ocrModelId,
      image: imagePath,
      options: { paragraph: false },
    });
    const result = await blocks;
    const text = result.map((b) => b.text).join(" ");
    const confidences = result
      .map((b) => b.confidence)
      .filter((c): c is number => c !== undefined);
    const avgConfidence = confidences.length
      ? confidences.reduce((a, b) => a + b, 0) / confidences.length
      : 0;
    console.log(
      `  ${result.length} bloques, confianza promedio: ${avgConfidence.toFixed(2)}`,
    );
    ocrByFile.set(file, { text, avgConfidence });
  }

  await unloadModel({ modelId: ocrModelId });
  console.log("▸ OCR model unloaded.");

  console.log("\n▸ Loading extraction model (QWEN3_4B_INST_Q4_K_M)...");
  const llmModelId = await loadModel({
    modelSrc: QWEN3_4B_INST_Q4_K_M,
    onProgress: (p) => console.log("  ", p),
  });
  console.log(`▸ Extraction model loaded. Model ID: ${llmModelId}`);

  const results: string[] = [
    "# QVAC extraction — resultados (Fase 2)",
    "",
    `OCR: OCR_LATIN. Extracción: QWEN3_4B_INST_Q4_K_M. Generado: ${new Date().toISOString()}`,
    "",
  ];

  for (const file of files) {
    const { text, avgConfidence } = ocrByFile.get(file)!;
    console.log(`\n▸ Extrayendo: ${file}`);
    const extracted = await extractFromOcrText(llmModelId, text);
    const extractionConfident =
      avgConfidence >= OCR_LOW_CONFIDENCE_THRESHOLD &&
      extracted.proveedor !== null &&
      extracted.monto !== null &&
      extracted.categoria !== null;

    console.log("  ", JSON.stringify(extracted));
    console.log(
      `   extractionConfident: ${extractionConfident} (OCR avg confidence: ${avgConfidence.toFixed(2)})`,
    );

    results.push(
      `## ${file}`,
      "",
      `OCR avg confidence: ${avgConfidence.toFixed(2)} — extractionConfident: ${extractionConfident}`,
      "",
      "Texto OCR crudo:",
      "```",
      text,
      "```",
      "",
      "Extraído:",
      "```json",
      JSON.stringify(extracted, null, 2),
      "```",
      "",
    );
  }

  writeFileSync(outPath, results.join("\n"));
  console.log(`\n▸ Written: ${outPath}`);

  await unloadModel({ modelId: llmModelId });
  console.log("▸ Extraction model unloaded. QVAC extraction test OK.");
  process.exit(0);
}

main().catch(async (error) => {
  console.error("✖ QVAC extraction test failed:", error);
  await close();
  process.exit(1);
});
