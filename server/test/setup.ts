import "dotenv/config";
import { execSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import pg from "pg";

// Runs once before the tests: builds a fresh clinic_test database.
export default async function setup() {
  const url = new URL(process.env.DATABASE_URL!);
  const admin = new pg.Client({ connectionString: url.href });
  await admin.connect();
  const found = await admin.query("SELECT 1 FROM pg_database WHERE datname = 'clinic_test'");
  if (found.rows.length === 0) await admin.query("CREATE DATABASE clinic_test");
  await admin.end();

  url.pathname = "/clinic_test";
  const db = new pg.Client({ connectionString: url.href });
  await db.connect();
  await db.query("DROP SCHEMA public CASCADE; CREATE SCHEMA public;");
  await db.query(await readFile(new URL("../../db/schema.sql", import.meta.url), "utf8"));
  await db.end();
  execSync("npx tsx src/seed.ts", { env: { ...process.env, DATABASE_URL: url.href } });
}
