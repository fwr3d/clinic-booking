-- Clinic Booking database schema

CREATE TABLE users (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  email text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  role text NOT NULL CHECK(role IN('patient','staff')),
  created_at timestamptz NOT NULL DEFAULT NOW()
);
CREATE TABLE providers (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  specialty text NOT NULL,
  bio text,
  visit_length integer CHECK(visit_length > 0) NOT NULL
);
