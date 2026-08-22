/**
 * Fase 0 — QVAC "hello world": proves the SDK loads a model and runs local
 * inference (text generation) end to end. Run with `npm run qvac:hello`
 * from apps/backend.
 *
 * Uses the smallest instruct model (1B) instead of the 4B budgeted for the
 * real pipeline — this script only needs to confirm the toolchain works,
 * not benchmark the production model.
 */
import {
  loadModel,
  completion,
  unloadModel,
  close,
  getSystemResources,
  LLAMA_3_2_1B_INST_Q4_0,
} from "@qvac/sdk";

async function main() {
  console.log("▸ System resources:");
  const resources = await getSystemResources({ sample: true });
  console.log(JSON.stringify(resources, null, 2));

  console.log("\n▸ Loading model (LLAMA_3_2_1B_INST_Q4_0)...");
  const modelId = await loadModel({
    modelSrc: LLAMA_3_2_1B_INST_Q4_0,
    onProgress: (progress) => console.log("  ", progress),
  });
  console.log(`▸ Model loaded. Model ID: ${modelId}`);

  const history = [
    {
      role: "user" as const,
      content: "Explain quantum computing in one sentence.",
    },
  ];

  console.log("\n▸ Running completion...");
  const result = completion({ modelId, history, stream: true });
  for await (const token of result.tokenStream) {
    process.stdout.write(token);
  }
  console.log("\n");

  await unloadModel({ modelId });
  console.log("▸ Model unloaded. QVAC hello world OK.");
  process.exit(0);
}

main().catch(async (error) => {
  console.error("✖ QVAC hello world failed:", error);
  await close();
  process.exit(1);
});
