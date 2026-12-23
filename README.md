# Clinic Booking

[![Tests](https://github.com/fwr3d/clinic-booking/actions/workflows/test.yml/badge.svg)](https://github.com/fwr3d/clinic-booking/actions/workflows/test.yml)

A web app where patients book visits with a clinic's providers and front-desk staff check them in.

**[Try the live demo](https://clinic-booking-zj75.onrender.com)** as a patient or as staff, no account needed. It runs on free hosting, so the first load can take about a minute.

| Pick a time | Staff schedule |
| --- | --- |
| ![Choosing a day and time with a doctor](docs/screenshots/pick-a-time.png) | ![Today's visits with check-in buttons](docs/screenshots/staff-schedule.png) |
| **Find a doctor** | **My visits** |
| ![Doctors with filters and next open time](docs/screenshots/doctors.png) | ![Upcoming visits with reschedule and cancel](docs/screenshots/my-visits.png) |

<details>
<summary>On a phone</summary>
<img src="docs/screenshots/phone.png" alt="Choosing a time on a phone" width="300">
</details>

The sign-in page has one-click buttons, or log in through the API:

| Role | Email | Password |
| --- | --- | --- |
| Patient | `patient@demo.com` | `demo123` |
| Staff | `staff@demo.com` | `demo123` |

## Features (v1)

| Feature | Who | What it does |
| --- | --- | --- |
| Sign in with one-click demo logins | Patient, staff | Try the app without making an account |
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
- **Roles checked on the server.** Patients can only change their own visits, and only staff can see the schedule. Passwords are hashed with bcrypt.
- **SQL-injection safe.** Every query is parameterized.

### Database

```mermaid
erDiagram
  users ||--o{ bookings : "books"
  users |o--o{ bookings : "checks in"
  providers ||--o{ bookings : "sees"
  providers ||--o{ availability : "works"
  users {
    int id PK
    text name
    text email UK
    text password_hash
    text role "patient or staff"
  }
  providers {
    int id PK
    text name
    text specialty
    int visit_length "minutes"
  }
  availability {
    int id PK
    int provider_id FK
    int day "0 = Sunday"
    time start_time
    time end_time
  }
  bookings {
    int id PK
    int patient_id FK
    int provider_id FK
    timestamptz start_time
    text status "booked, cancelled, checked_in"
    int checked_in_by FK
  }
```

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

## Tests

`npm.cmd test` in `server/`. They run against a separate `clinic_test` database that is rebuilt every time, and on every push with GitHub Actions.

## Put it online

Any Node host with a Postgres database works.

1. Load `db/schema.sql` into the database, then run the seed script once.
2. Set `DATABASE_URL` (a direct connection, not a pooled one), `SESSION_SECRET` and `NODE_ENV=production`.
3. Build with `npm run build` and start with `npm start`, both from the main folder.

## Tech stack

TypeScript · React · Vite · Node.js · Express · PostgreSQL · node-postgres (`pg`) · Vitest · GitHub Actions
