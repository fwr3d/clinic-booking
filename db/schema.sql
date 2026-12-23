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
CREATE TABLE availability (
  id integer generated always as identity primary key,
  provider_id integer not null REFERENCES providers(id),
  day integer check(day >= 0 and day < 7) not null,
  start_time time not null,
  end_time time check(end_time > start_time) not null
);
create table bookings (
  id integer generated always as identity primary key,
  patient_id integer not null REFERENCES users(id),
  provider_id integer not null references providers(id),
  start_time timestamptz not null,
  status text check(status in('booked','cancelled','checked_in')) default 'booked' not null,
  checked_in_by integer references users(id),
  created_at timestamptz not null default now()
);
create unique index one_booking_per_slot
  on bookings (provider_id, start_time)
  where status <> 'cancelled';

-- Who is signed in right now. The server (connect-pg-simple) manages these rows.
CREATE TABLE session (
  sid varchar PRIMARY KEY,
  sess json NOT NULL,
  expire timestamp(6) NOT NULL
);
CREATE INDEX session_expire ON session (expire);
