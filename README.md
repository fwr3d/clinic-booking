# Clinic Booking

A web app where patients book visits with a clinic's providers and front-desk staff check them in.

**[Try the live demo](https://clinic-booking-zj75.onrender.com)** as a patient or as staff, no account needed. It runs on free hosting, so the first load can take about a minute.

## Features (v1)

| Feature | Who | Done when |
| --- | --- | --- |
| Sign in with one-click demo logins | Patient, staff | A visitor can try the app without making an account |
| Browse providers, filter by specialty | Patient | Cards show name, specialty and next open time |
| See open times and book | Patient | Booking a time removes it for everyone |
| My visits: view, cancel, reschedule | Patient | Cancel frees the time; reschedule moves the visit |
| Today's schedule with check-in | Staff | Staff see every provider's visits for today and check patients in |

## How it works

```
React (client/)  →  Express API (server/)  →  PostgreSQL (db/)
```

- **Frontend:** React + TypeScript (Vite). Shows data and sends clicks to the API. Never talks to the database.
- **API:** Node.js + Express + TypeScript. Checks who you are and what you may do, then reads or writes the database.
- **Database:** PostgreSQL. Stores users, providers, weekly hours and bookings, and is the final guard against double booking.

Highlights:

- **No double booking, even under concurrent requests.** A partial unique index on `bookings(provider_id, start_time)` that ignores cancelled rows. The database accepts the first insert and rejects the second.
- **Open times are computed, not stored.** Weekly hours plus each provider's visit length are cut into slots, minus booked times.
- **Time-zone safe.** Bookings are `timestamptz`, so a 9:00 visit shows as 9:00 wherever the server runs.
- **SQL-injection safe.** Every query is parameterized.

More detail: [architecture](docs/ARCHITECTURE.md) · [design](docs/DESIGN.md) · [database](docs/DATABASE.md) · [API](docs/API.md) · [decisions](docs/DECISIONS.md) · [roadmap](docs/ROADMAP.md)

## Run it locally (Windows PowerShell)

Needs Node.js 24+ and PostgreSQL 19.

1. Create the database and load the schema:
   ```powershell
   createdb -U postgres clinic_app
   psql -U postgres -d clinic_app -f db\schema.sql
   ```
2. API:
   ```powershell
   cd server
   copy .env.example .env   # then put your Postgres password in .env
   npm.cmd install
   npm.cmd run seed
   npm.cmd run dev
   ```
   Runs on http://localhost:3001 (check http://localhost:3001/api/health).
3. Frontend, in a second terminal:
   ```powershell
   cd client
   npm.cmd install
   npm.cmd run dev
   ```
   Open http://localhost:5173.

## Put it online

Any Node host with a Postgres database works.

1. Load `db/schema.sql` into the database, then run the seed script once.
2. Set `DATABASE_URL` (a direct connection, not a pooled one), `SESSION_SECRET` and `NODE_ENV=production`.
3. Build with `npm run build` and start with `npm start`, both from the main folder.

## Tech stack

TypeScript · React · Vite · Node.js · Express · PostgreSQL · node-postgres (`pg`)
