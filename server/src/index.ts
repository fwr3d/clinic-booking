import express from "express";
import "dotenv/config";
import { pool } from "./db.js";

const app = express();
app.use(express.json());

app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true, db: "connected" });
  } catch (err) {
    res.status(500).json({ ok: false, db: "not connected" });
  }
});
app.get("/api/providers", async (req, res) => {
  const result = await pool.query("select * from providers");
  res.json(result.rows);
});
const port = Number(process.env.PORT) || 3001;
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
