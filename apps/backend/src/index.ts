import cors from "cors";
import express from "express";
import { receiptsRouter } from "./routes/receipts.js";
import { pedidosRouter } from "./routes/pedidos.js";

const app = express();
const port = process.env.PORT ?? 4000;

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/receipts", receiptsRouter);
app.use("/api/pedidos", pedidosRouter);

app.listen(port, () => {
  console.log(`nazzus backend listening on http://localhost:${port}`);
});
