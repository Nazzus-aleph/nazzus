/**
 * Chatbot — RAG over uploaded receipts + the store's WooCommerce
 * products/orders (two separate workspaces, merged at query time).
 *
 * NOT part of the ReciboIA hackathon track submission. CONTEXTO-PROYECTO.md
 * § 3 explicitly bans "RAG sobre las reglas de negocio" (the rules engine's
 * thresholds/decisions) — this is RAG over receipt *data* for Q&A, the
 * rules engine's decide() is never touched or reasoned over here. § 10
 * closes the door on anything not on its feature list. This chatbot is a
 * separate feature the user asked for, built on the side — keep it out of
 * whatever gets demoed/submitted for the track. See .agents/context/project.md.
 *
 * The receipts workspace works with zero external dependencies (no
 * WooCommerce credentials needed) — the WooCommerce workspace is additive
 * when that's configured, and degrades to "no results from that source"
 * otherwise (ragSearch on a workspace that was never synced just returns
 * empty, per the SDK's own contract — see answerChatQuery).
 *
 * Uses QVAC's built-in RAG (ragIngest/ragSearch — chunk+embed+store and
 * vector search in one call each) plus the same QWEN3_4B_INST_Q4_K_M
 * already loaded for the receipts pipeline, so this doesn't add a second
 * 4B model to the RAM budget — only the much smaller embedding model.
 */
import {
  loadModel,
  unloadModel,
  completion,
  ragIngest,
  ragSearch,
  ragCloseWorkspace,
  GTE_LARGE_FP16,
} from "@qvac/sdk";
import { getProductosWooCommerce, getPedidosWooCommerce } from "./woocommerce.js";
import { loadExtractionModel } from "./qvac.js";
import { listReceipts } from "../services/receiptsService.js";
import type { ReceiptWithDecision } from "../types/receipt.js";

const WOOCOMMERCE_WORKSPACE = "woocommerce";
const RECEIPTS_WORKSPACE = "receipts";

let cachedEmbeddingModelId: string | null = null;
// Caches the in-flight load, not just the resolved id — see the identical
// comment on loadExtractionModel in qvac.ts. Concretely hit here: index.ts
// now fires syncReceiptsToRag() and syncWooCommerceToRag() concurrently at
// startup, and both call loadEmbeddingModel().
let loadingEmbeddingModel: Promise<string> | null = null;

export async function loadEmbeddingModel(): Promise<string> {
  if (cachedEmbeddingModelId) return cachedEmbeddingModelId;
  if (!loadingEmbeddingModel) {
    loadingEmbeddingModel = loadModel({ modelSrc: GTE_LARGE_FP16 })
      .then((id) => {
        cachedEmbeddingModelId = id;
        return id;
      })
      .finally(() => {
        loadingEmbeddingModel = null;
      });
  }
  return loadingEmbeddingModel;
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
    workspace: WOOCOMMERCE_WORKSPACE,
    chunk: false, // each doc is already one short, self-contained fact
  });

  return { productsIngested: products.length, ordersIngested: orders.length };
}

function receiptToDoc(r: ReceiptWithDecision): string {
  const e = r.extracted;
  const monto =
    e.monto !== null ? `${e.monto} ${e.moneda ?? "CRC"}` : "monto no determinado";
  const items = e.items.length > 0 ? e.items.join(", ") : "sin ítems detallados";
  return `Recibo "${r.fileName}" (subido ${r.uploadedAt}). Proveedor: ${e.proveedor ?? "desconocido"}. Fecha: ${e.fecha ?? "desconocida"}. Monto: ${monto}. Categoría: ${e.categoria ?? "sin categoría"}. Ítems: ${items}. Decisión: ${r.decision.status} — ${r.decision.explanation}`;
}

/**
 * Re-ingests the full current receipt list into its own RAG workspace.
 * Receipts change on every upload (unlike WooCommerce, synced once at
 * startup), and ragIngest has no upsert/dedupe — re-running it naively would
 * pile up duplicate copies of every receipt forever. Closing with
 * deleteOnClose first makes each sync a clean full replace instead.
 * Called fresh at the top of every answerChatQuery, so there's no separate
 * cache-invalidation hook needed in receiptsService.ts's write paths.
 */
export async function syncReceiptsToRag(): Promise<{ receiptsIngested: number }> {
  const modelId = await loadEmbeddingModel();
  const documents = listReceipts().map(receiptToDoc);

  try {
    await ragCloseWorkspace({
      workspace: RECEIPTS_WORKSPACE,
      deleteOnClose: true,
    });
  } catch {
    // First sync ever — the workspace doesn't exist yet. Nothing to clear.
  }

  if (documents.length > 0) {
    await ragIngest({
      modelId,
      documents,
      workspace: RECEIPTS_WORKSPACE,
      chunk: false, // each doc is already one short, self-contained fact
    });
  }

  return { receiptsIngested: documents.length };
}

const CHAT_SYSTEM_PROMPT = `Sos un asistente que responde preguntas sobre los recibos de gasto subidos al
sistema y, cuando hay datos disponibles, sobre la tienda WooCommerce (productos/pedidos).
Usá SOLO el contexto que te paso — no inventes recibos, productos, precios ni pedidos que no estén ahí.
Si el contexto no alcanza para responder, decilo claramente en vez de adivinar.
Respondé en español, en un párrafo corto.`;

export interface ChatAnswer {
  answer: string;
  sources: Array<{ content: string; score: number }>;
}

/**
 * RAG-answers a question: searches both workspaces (receipts always
 * available, WooCommerce only if it's been synced — an empty/never-synced
 * workspace just returns [] per the SDK's contract, not an error), merges
 * by score, then hands the top matches to completion() as context. Reuses
 * the receipts pipeline's LLM (loadExtractionModel) — same model, same RAM
 * budget, different prompt.
 */
export async function answerChatQuery(question: string): Promise<ChatAnswer> {
  const embeddingModelId = await loadEmbeddingModel();
  const llmModelId = await loadExtractionModel();

  // Receipts can change between queries (new upload) — see syncReceiptsToRag.
  // WooCommerce doesn't change mid-session, so it's synced once at startup
  // (index.ts) / on demand (POST /api/chat/sync), not on every query here.
  await syncReceiptsToRag();

  const [receiptResults, wooResults] = await Promise.all([
    ragSearch({
      modelId: embeddingModelId,
      query: question,
      topK: 6,
      workspace: RECEIPTS_WORKSPACE,
    }),
    ragSearch({
      modelId: embeddingModelId,
      query: question,
      topK: 4,
      workspace: WOOCOMMERCE_WORKSPACE,
    }),
  ]);

  const results = [...receiptResults, ...wooResults].sort(
    (a, b) => b.score - a.score,
  );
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
