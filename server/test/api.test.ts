import request from "supertest";
import { expect, test } from "vitest";
import { app } from "../src/index.js";

test("a wrong password gives 401", async () => {
  const res = await request(app)
    .post("/api/auth/login")
    .send({ email: "patient@demo.com", password: "wrong" });

  expect(res.status).toBe(401);
});
