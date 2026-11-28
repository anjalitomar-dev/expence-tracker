import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadDb } from "./config/db.js";
import rateLimiter from "./middleware/rateLimiter.js";
import authRoutes from "./routes/authRoutes.js";
import transactionsRoutes from "./routes/transactionsRoutes.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 5001;

loadDb();
const app = express();
app.set("trust proxy", true);
app.use(express.json({ limit: "100kb" }));
app.use("/api", rateLimiter);

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/transactions", transactionsRoutes);
app.use("/api", (_req, res) => res.status(404).json({ message: "Not found." }));

app.use(express.static(path.join(__dirname, "..", "public")));

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.status === 400 ? "Bad request." : "Server error." });
});

app.listen(PORT, () => console.log(`Expense Manager running -> http://localhost:${PORT}`));
