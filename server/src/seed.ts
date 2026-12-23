import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { pool } from "./db.js";
import bcrypt from "bcryptjs";
const sql = await readFile(new URL("../../db/seed.sql", import.meta.url), "utf8");
await pool.query(sql);
const hash = await bcrypt.hash("demo123",10);
await pool.query(
    `INSERT INTO users (name, email, password_hash, role) 
    VALUES ('Demo Patient', 'patient@demo.com', $1, 'patient'),
    ('Demo Staff','staff@demo.com',$1,'staff')`, [hash])

// Patients and visits for today, so the staff schedule has something to show.
// Nobody can sign in as these patients: their password is random.
const noLogin = await bcrypt.hash(randomUUID(), 10);
await pool.query(
  `INSERT INTO users (name, email, password_hash, role) VALUES
    ('Ana Lopez', 'ana@demo.com', $1, 'patient'),
    ('Marcus Reed', 'marcus@demo.com', $1, 'patient'),
    ('Priya Shah', 'priya@demo.com', $1, 'patient'),
    ('Tom Becker', 'tom@demo.com', $1, 'patient')`,
  [noLogin]
);
await pool.query(
  `INSERT INTO bookings (patient_id, provider_id, start_time, status, checked_in_by) VALUES
    (3, 1, CURRENT_DATE + time '09:00', 'checked_in', 2),
    (4, 3, CURRENT_DATE + time '09:30', 'checked_in', 2),
    (5, 2, CURRENT_DATE + time '10:20', 'booked', NULL),
    (6, 1, CURRENT_DATE + time '11:00', 'booked', NULL),
    (3, 4, CURRENT_DATE + time '14:15', 'booked', NULL),
    (4, 2, CURRENT_DATE + time '15:00', 'cancelled', NULL)`
);
console.log("Seed data loaded.");

await pool.end();
