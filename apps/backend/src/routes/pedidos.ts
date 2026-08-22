import { Router } from "express";
import { getPedidosWooCommerce } from "../lib/woocommerce.js";

export const pedidosRouter = Router();

// GET /api/pedidos — real WooCommerce orders, for cross-referencing
// uploaded receipts against actual purchase orders (the track's flagship
// requirement — see CONTEXTO-PROYECTO.md § 1).
pedidosRouter.get("/", async (_req, res) => {
  try {
    const pedidos = await getPedidosWooCommerce();
    res.json(pedidos);
  } catch (error) {
    console.error("Failed to fetch WooCommerce orders:", error);
    res.status(502).json({ error: "Failed to reach WooCommerce" });
  }
});
