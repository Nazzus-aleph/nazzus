/**
 * WooCommerce is the real data source (§1, CONTEXTO-PROYECTO.md) — receipts
 * get cross-checked against real orders here, not just against
 * reglas_negocio.json. Read-only API key; never write to the store from
 * this backend.
 */
// This package is CJS. TS/esbuild's ESM interop wrapping for `import
// WooCommerceRestApi from "..."` / `import * as X from "..."` is
// inconsistent depending on how this file is loaded (direct default import
// resolves to the namespace object, not the class — "is not a constructor").
// `createRequire` sidesteps that ambiguity: it always returns the raw CJS
// `module.exports`, deterministically.
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const WooCommerceRestApi: typeof import("@woocommerce/woocommerce-rest-api").default =
  require("@woocommerce/woocommerce-rest-api").default;

export interface WooOrder {
  id: number;
  status: string;
  total: string;
  date_created: string;
  billing: { first_name: string; last_name: string };
  line_items: Array<{
    product_id: number;
    name: string;
    quantity: number;
    total: string;
  }>;
}

function getClient(): InstanceType<typeof WooCommerceRestApi> {
  const url = process.env.WOO_URL;
  const consumerKey = process.env.WOO_CONSUMER_KEY;
  const consumerSecret = process.env.WOO_CONSUMER_SECRET;

  if (!url || !consumerKey || !consumerSecret) {
    throw new Error(
      "WOO_URL, WOO_CONSUMER_KEY, WOO_CONSUMER_SECRET must be set — see apps/backend/.env.example",
    );
  }

  return new WooCommerceRestApi({
    url,
    consumerKey,
    consumerSecret,
    version: "wc/v3",
  });
}

/**
 * Fetch recent orders to cross-reference against uploaded receipts (match
 * proveedor/monto against a real purchase order — the brief's flagship
 * requirement, not a mocked comparison).
 */
export async function getPedidosWooCommerce(): Promise<WooOrder[]> {
  const wcApi = getClient();
  const response = await wcApi.get("orders", {
    per_page: 20,
    status: "processing",
  });
  return response.data as WooOrder[];
}

export interface WooProduct {
  id: number;
  name: string;
  price: string;
  stock_status: string;
  short_description: string;
  categories: Array<{ name: string }>;
}

/**
 * Fetch products — used to seed the chatbot's RAG workspace (chatbot.ts).
 * Not part of the ReciboIA track submission; see .agents/context/project.md.
 * Paginates (WooCommerce caps per_page at 100) up to `maxProducts`.
 */
export async function getProductosWooCommerce(
  maxProducts = 200,
): Promise<WooProduct[]> {
  const wcApi = getClient();
  const perPage = 100;
  const all: WooProduct[] = [];
  for (let page = 1; all.length < maxProducts; page++) {
    const response = await wcApi.get("products", {
      per_page: perPage,
      page,
      status: "publish",
    });
    const batch = response.data as WooProduct[];
    all.push(...batch);
    if (batch.length < perPage) break; // last page
  }
  return all.slice(0, maxProducts);
}
