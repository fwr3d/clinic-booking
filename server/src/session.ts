import "dotenv/config";
import session from "express-session";

// What we remember about a logged-in user between requests.
declare module "express-session" {
  interface SessionData {
    userId: number;
    role: "patient" | "staff";
  }
}

const secret = process.env.SESSION_SECRET;
if (!secret) throw new Error("SESSION_SECRET is missing from server/.env");

export const sessions = session({
  secret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true, // page scripts can't read the cookie
    sameSite: "lax",
    maxAge: 1000 * 60 * 60 * 8, // 8 hours
  },
});
