import request from "supertest";
import { expect, test } from "vitest";
import { app } from "../src/index.js";

test("a wrong password gives 401", async () => {
  const res = await request(app)
    .post("/api/auth/login")
    .send({ email: "patient@demo.com", password: "wrong" });

  expect(res.status).toBe(401);
});
test("the same time can't be booked twice", async () => {
  const patient = request.agent(app);
  await patient.post("/api/auth/login").send({ email: "patient@demo.com", password: "demo123" });

  const visit = { provider_id: 1, start_time: "2027-01-11T09:00" };
  const first = await patient.post("/api/bookings").send(visit);
  const second = await patient.post("/api/bookings").send(visit);

  expect(first.status).toBe(201);
  expect(second.status).toBe(400);
});
test("no open times on a day off", async () => {
  const res = await request(app).get("/api/providers/1/slots?date=2027-01-10");

  expect(res.status).toBe(200);
  expect(res.body).toEqual([]);
});