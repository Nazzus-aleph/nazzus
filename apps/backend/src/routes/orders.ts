import { Router } from "express";
import { getWooCommerceOrders } from "../lib/woocommerce.js";

export const ordersRouter = Router();

// GET /api/orders — real WooCommerce orders, for cross-referencing
// uploaded receipts against actual purchase orders (the track's flagship
// requirement — see PROJECT-CONTEXT.md § 1).
ordersRouter.get("/", async (_req, res) => {
  try {
    const orders = await getWooCommerceOrders();
    res.json(orders);
  } catch (error) {
    console.error("Failed to fetch WooCommerce orders:", error);
    res.status(502).json({ error: "Failed to reach WooCommerce" });
  }
});
