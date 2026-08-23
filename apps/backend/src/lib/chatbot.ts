/**
 * WooCommerce chatbot — RAG over the store's products/orders.
 *
 * NOT part of the ReciboIA hackathon track submission. CONTEXTO-PROYECTO.md
 * § 3 explicitly bans "RAG sobre las reglas de negocio" and § 10 closes the
 * door on anything not on its feature list. This chatbot is a separate
 * feature the user asked for, built on the side — keep it out of whatever
 * gets demoed/submitted for the track. See .agents/context/project.md.
 *
 * Uses QVAC's built-in RAG (ragIngest/ragSearch — chunk+embed+store and
 * vector search in one call each) plus the same QWEN3_4B_INST_Q4_K_M
 * already loaded for the receipts pipeline, so this doesn't add a second
 * 4B model to the RAM budget — only the much smaller embedding model.
 */
import { loadModel, unloadModel, completion, ragIngest, ragSearch, GTE_LARGE_FP16 } from "@qvac/sdk";
import { getProductosWooCommerce, getPedidosWooCommerce } from "./woocommerce.js";
import { loadExtractionModel } from "./qvac.js";

const WORKSPACE = "woocommerce";

let cachedEmbeddingModelId: string | null = null;

export async function loadEmbeddingModel(): Promise<string> {
  if (cachedEmbeddingModelId) return cachedEmbeddingModelId;
  cachedEmbeddingModelId = await loadModel({ modelSrc: GTE_LARGE_FP16 });
  return cachedEmbeddingModelId;
}

export async function unloadEmbeddingModel(): Promise<void> {
  if (!cachedEmbeddingModelId) return;
  await unloadModel({ modelId: cachedEmbeddingModelId });
  cachedEmbeddingModelId = null;
}

function productToDoc(p: {
  id: number;
  name: string;
  price: string;
  stock_status: string;
  short_description: string;
  categories: Array<{ name: string }>;
}): string {
  const categorias = p.categories.map((c) => c.name).join(", ");
  const desc = p.short_description.replace(/<[^>]+>/g, "").trim();
  return `Producto: ${p.name}. Precio: ₡${p.price}. Estado de stock: ${p.stock_status}. Categorías: ${categorias || "sin categoría"}.${desc ? ` Descripción: ${desc}.` : ""}`;
}

function orderToDoc(o: {
  id: number;
  status: string;
  total: string;
  date_created: string;
  billing: { first_name: string; last_name: string };
  line_items: Array<{ name: string; quantity: number }>;
}): string {
  const items = o.line_items.map((i) => `${i.name} x${i.quantity}`).join(", ");
  return `Pedido #${o.id}, estado ${o.status}, total ₡${o.total}, fecha ${o.date_created}, cliente ${o.billing.first_name} ${o.billing.last_name}. Items: ${items}.`;
}

/**
 * Pulls products + orders from WooCommerce and ingests them into the RAG
 * workspace. Idempotent enough for a hackathon demo — re-running re-ingests
 * (ragIngest doesn't dedupe by content), call this once at startup, not per
 * request.
 */
export async function syncWooCommerceToRag(): Promise<{
  productsIngested: number;
  ordersIngested: number;
}> {
  const modelId = await loadEmbeddingModel();

  const [products, orders] = await Promise.all([
    getProductosWooCommerce(200),
    getPedidosWooCommerce(),
  ]);

  const documents = [
    ...products.map(productToDoc),
    ...orders.map(orderToDoc),
  ];

  await ragIngest({
    modelId,
    documents,
    workspace: WORKSPACE,
    chunk: false, // each doc is already one short, self-contained fact
  });

  return { productsIngested: products.length, ordersIngested: orders.length };
}

const CHAT_SYSTEM_PROMPT = `Sos un asistente que responde preguntas sobre la tienda WooCommerce, usando SOLO
el contexto que te paso — no inventes productos, precios ni pedidos que no estén ahí.
Si el contexto no alcanza para responder, decilo claramente en vez de adivinar.
Respondé en español, en un párrafo corto.`;

export interface ChatAnswer {
  answer: string;
  sources: Array<{ content: string; score: number }>;
}

/**
 * RAG-answers a question: ragSearch the workspace, then hand the top
 * matches to completion() as context. Reuses the receipts pipeline's LLM
 * (loadExtractionModel) — same model, same RAM budget, different prompt.
 */
export async function answerChatQuery(question: string): Promise<ChatAnswer> {
  const embeddingModelId = await loadEmbeddingModel();
  const llmModelId = await loadExtractionModel();

  const results = await ragSearch({
    modelId: embeddingModelId,
    query: question,
    topK: 5,
    workspace: WORKSPACE,
  });

  const context = results.map((r) => `- ${r.content}`).join("\n");

  const run = completion({
    modelId: llmModelId,
    stream: false,
    captureThinking: true,
    kvCache: false,
    // Higher than the receipts pipeline's 512 — longer retrieved context
    // means longer thinking before the model gets to the actual answer;
    // 512 was observed to run out mid-<think>, leaving contentText empty.
    generationParams: { predict: 1024 },
    history: [
      { role: "system", content: CHAT_SYSTEM_PROMPT },
      {
        role: "user",
        content: `Contexto:\n${context || "(sin resultados relevantes)"}\n\nPregunta: ${question}`,
      },
    ],
  });
  const result = await run.final;

  return {
    answer: result.contentText.trim(),
    sources: results.map((r) => ({ content: r.content, score: r.score })),
  };
}
