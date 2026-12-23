import pg from "pg";
import "dotenv/config";

// The clinic is in Indianapolis, so "9:00" and "today" always mean its time,
// even when the server runs somewhere else.
const CLINIC_TIME_ZONE = "America/Indiana/Indianapolis";
process.env.TZ = CLINIC_TIME_ZONE;

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  options: `-c TimeZone=${CLINIC_TIME_ZONE}`,
});

// Hosted databases close idle connections. Without this, that would crash the server.
pool.on("error", (err) => console.error("Lost an idle database connection:", err.message));
