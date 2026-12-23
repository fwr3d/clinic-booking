import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { pool } from "./db.js";
import { addTodaysVisits } from "./demo.js";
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
await addTodaysVisits();
console.log("Seed data loaded.");

await pool.end();
