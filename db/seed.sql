-- Sample data for local development.
-- Wipes users, providers, availability and bookings, then adds fresh rows.
-- The demo users are added in server/src/seed.ts, because their passwords need hashing.

TRUNCATE bookings, availability, providers, users RESTART IDENTITY CASCADE;

INSERT INTO providers (name, specialty, bio, visit_length) VALUES
  ('Dr. Maya Patel', 'Family Medicine', 'Fifteen years in primary care. Focuses on preventive health.', 30),
  ('Dr. James Okafor', 'Dermatology', 'Treats skin, hair and nail conditions for all ages.', 20),
  ('Dr. Elena Ruiz', 'Pediatrics', NULL, 30),
  ('Dr. Sam Lee', 'Physical Therapy', 'Sports injuries and post-surgery recovery.', 45);

-- day: 0 = Sunday ... 6 = Saturday
INSERT INTO availability (provider_id, day, start_time, end_time) VALUES
  (1, 1, '09:00', '17:00'),
  (1, 3, '09:00', '17:00'),
  (1, 5, '09:00', '13:00'),
  (2, 2, '10:00', '16:00'),
  (2, 4, '10:00', '16:00'),
  (3, 1, '08:00', '12:00'),
  (3, 2, '08:00', '12:00'),
  (3, 3, '08:00', '12:00'),
  (4, 4, '12:00', '18:00'),
  (4, 6, '09:00', '14:00');
