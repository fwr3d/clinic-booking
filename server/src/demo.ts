import { pool } from "./db.js";

// Sample visits, so the staff schedule always has something to show.
// Does nothing if today's were already added.
export async function addTodaysVisits() {
  await pool.query(
    `INSERT INTO bookings (patient_id, provider_id, start_time, status, checked_in_by)
     SELECT patient.id, provider.id, CURRENT_DATE + v.at::time, v.status,
       CASE WHEN v.status = 'checked_in' THEN (SELECT id FROM users WHERE email = 'staff@demo.com') END
     FROM (VALUES
       ('ana@demo.com', 'Dr. Maya Patel', '09:00', 'checked_in'),
       ('marcus@demo.com', 'Dr. Elena Ruiz', '09:30', 'checked_in'),
       ('priya@demo.com', 'Dr. James Okafor', '10:20', 'booked'),
       ('tom@demo.com', 'Dr. Maya Patel', '11:00', 'booked'),
       ('ana@demo.com', 'Dr. Sam Lee', '14:15', 'booked')
     ) AS v (email, doctor, at, status)
     JOIN users patient ON patient.email = v.email
     JOIN providers provider ON provider.name = v.doctor
     WHERE NOT EXISTS (
       SELECT 1 FROM bookings
       JOIN users ON users.id = bookings.patient_id
       WHERE users.email = 'ana@demo.com' AND bookings.start_time::date = CURRENT_DATE
     )
     ON CONFLICT DO NOTHING`
  );
}
