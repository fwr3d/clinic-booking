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
app.get("/api/providers/:id", async (req, res) => {
  
  const result = await pool.query("SELECT * FROM providers WHERE id = $1", [req.params.id]);
  if (result.rows.length === 0) {
    return res.status(404).json({ error: "Provider not found" });
  }
  res.json(result.rows[0]);
});
app.get("/api/providers/:id/slots", async (req, res) => {
  const date = req.query.date;

  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ error: "date must be YYYY-MM-DD" });
  }

  const provider = await pool.query(
    "SELECT visit_length FROM providers WHERE id = $1",
    [req.params.id]
  );
  if (provider.rows.length===0) {
    return res.status(404).json({ error: "Provider not found" });
  }

  const avail = await pool.query(
    "SELECT start_time, end_time FROM availability WHERE provider_id = $1 AND day = EXTRACT(DOW FROM $2::date)",
    [req.params.id, date]
  );

    const booked = await pool.query(
    "SELECT start_time FROM bookings WHERE provider_id = $1 AND start_time::date = $2::date AND status <> 'cancelled'",
    [req.params.id, date]
  );

  res.json({ avail: avail.rows, booked: booked.rows }); // temporary
});
const port = Number(process.env.PORT) || 3001;
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
