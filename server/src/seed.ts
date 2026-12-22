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
console.log("Seed data loaded.");

await pool.end();
