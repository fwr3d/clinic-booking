import "dotenv/config";
import connectPgSimple from "connect-pg-simple";
import session from "express-session";
import { pool } from "./db.js";

// What we remember about a logged-in user between requests.
declare module "express-session" {
  interface SessionData {
    userId: number;
    role: "patient" | "staff";
  }
}

const secret = process.env.SESSION_SECRET;
if (!secret) throw new Error("SESSION_SECRET is missing (locally it goes in server/.env)");

const PgStore = connectPgSimple(session);

export const sessions = session({
  store: new PgStore({ pool }), // in the database, so a restart keeps people signed in
  secret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true, // page scripts can't read the cookie
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production", // online, only send it over https
    maxAge: 1000 * 60 * 60 * 8, // 8 hours
  },
});
