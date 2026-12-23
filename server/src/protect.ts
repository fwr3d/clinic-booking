import type { NextFunction, Request, Response } from "express";
import { ipKeyGenerator, rateLimit } from "express-rate-limit";

// Ten wrong passwords from one address, then a 15 minute wait. Correct ones don't count.
export const limitLogin = rateLimit({
  windowMs: 1000 * 60 * 15,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  // Online, Cloudflare sits in front of us and puts the visitor's real address in this header.
  keyGenerator: (req) => ipKeyGenerator(req.get("cf-connecting-ip") ?? req.ip ?? ""),
  message: { error: "Too many wrong passwords. Please try again in 15 minutes." },
});

// A request without a JSON body gets an empty one, so routes can always read req.body.
export function alwaysBody(req: Request, _res: Response, next: NextFunction) {
  req.body ??= {};
  next();
}

export function unknownRoute(_req: Request, res: Response) {
  res.status(404).json({ error: "Not found" });
}

// Requests Express can't read, like broken JSON (400) or a huge body (413), are not our crash.
export function badRequest(err: any, _req: Request, res: Response, next: NextFunction) {
  if (err.status === 413) return res.status(413).json({ error: "That request is too large" });
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: "That request could not be read" });
  }
  next(err);
}
