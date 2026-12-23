import { pool } from "./db.js";

// Sample visits for today, so the staff schedule has something to show.
// They only use doctors who work today. On Sundays the clinic is closed.
export async function addTodaysVisits() {
  // Every time today's doctors work, with four patients spread across them.
  // Does nothing if today's were already added.
  await pool.query(
    `WITH slots AS (
       SELECT provider_id, at,
         row_number() OVER (ORDER BY at, provider_id) AS nth,
         count(*) OVER () AS total
       FROM (
         SELECT a.provider_id, CURRENT_DATE + a.start_time + n * make_interval(mins => p.visit_length) AS at
         FROM availability a
         JOIN providers p ON p.id = a.provider_id
         CROSS JOIN LATERAL generate_series(
           0, floor(extract(epoch FROM a.end_time - a.start_time) / 60 / p.visit_length)::int - 1
         ) AS n
         WHERE a.day = extract(dow FROM CURRENT_DATE)
       ) AS times
     )
     INSERT INTO bookings (patient_id, provider_id, start_time)
     SELECT users.id, slots.provider_id, slots.at
     FROM (VALUES (0, 'ana@demo.com'), (1, 'marcus@demo.com'), (2, 'priya@demo.com'), (3, 'tom@demo.com')) AS v (k, email)
     JOIN users ON users.email = v.email
     JOIN slots ON slots.nth = 1 + v.k * slots.total / 4
     WHERE NOT EXISTS (
       SELECT 1 FROM bookings
       JOIN users ON users.id = bookings.patient_id
       WHERE users.email = 'ana@demo.com' AND bookings.start_time::date = CURRENT_DATE
     )
     ON CONFLICT DO NOTHING`
  );

  // Two of them arrive on time. The others wait for someone to check them in.
  await pool.query(
    `UPDATE bookings SET status = 'checked_in',
       checked_in_by = (SELECT id FROM users WHERE email = 'staff@demo.com')
     WHERE status = 'booked'
       AND start_time::date = CURRENT_DATE AND start_time <= now()
       AND patient_id IN (SELECT id FROM users WHERE email IN ('ana@demo.com', 'marcus@demo.com'))`
  );
}
