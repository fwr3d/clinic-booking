# Architecture

Three parts. The browser never touches the database: every read and write goes through the API, which checks who you are and what you may do.

```
┌──────────────────┐   fetch /api/...   ┌───────────────────┐   SQL ($1 params)   ┌──────────────┐
│ React (client/)  │ ─────────────────▶ │ Express (server/) │ ──────────────────▶ │ PostgreSQL   │
│ Vite, port 5173  │ ◀───── JSON ────── │ port 3001         │ ◀────── rows ────── │ clinic_app   │
└──────────────────┘                    └───────────────────┘                     └──────────────┘
```

In development, Vite proxies `/api` to `localhost:3001` ([`client/vite.config.ts`](../client/vite.config.ts)), so the frontend calls `fetch('/api/providers')` with no CORS setup.

## Folders

| Path | What's in it |
| --- | --- |
| `client/` | React + TypeScript app (Vite) |
| `client/src/App.tsx` | Asks who is signed in, then shows the right screen |
| `client/src/SignIn.tsx` | Demo login buttons |
| `client/src/Doctors.tsx` | Search doctors, see open times, and book or move a visit |
| `client/src/Portrait.tsx` | The drawn doctor portraits |
| `client/src/Schedule.tsx` | Staff: today's visits and check-in |
| `client/src/Visits.tsx` | My visits: loads the list and cancels |
| `client/src/VisitList.tsx` | How the My visits page looks |
| `client/src/slots.ts` | Date helpers and loading open times |
| `client/src/tokens.css` | Design tokens (colors, radii, motion) |
| `server/src/index.ts` | Express app and all routes |
| `server/src/server.ts` | Starts the server (kept apart so tests can load the app without it). In production it also sends the built website |
| `server/src/protect.ts` | Login limit, and clear answers to requests that make no sense |
| `server/src/demo.ts` | Adds sample visits for today |
| `server/test/` | API tests, run against their own `clinic_test` database |
| `server/src/db.ts` | The `pg` connection pool, configured from `DATABASE_URL` |
| `server/src/seed.ts` | Loads `db/seed.sql` (`npm.cmd run seed`) |
| `server/.env` | `PORT`, `DATABASE_URL` and `SESSION_SECRET`. Gitignored; copy from `.env.example` |
| `db/schema.sql` | Tables, constraints, the double-booking index |
| `db/seed.sql` | 4 providers and their weekly hours. Wipes bookings |
| `docs/` | These docs |

## A booking, end to end

1. The patient picks a time and clicks **Confirm booking**.
2. React sends `POST /api/bookings` with the provider and start time.
3. The API checks the user is signed in and the time is open.
4. The API inserts the row. If the unique index rejects it, someone else just took the slot, and the API returns 409 "that time was just taken".
5. React says "You're booked" under the doctor, or shows the error with fresh times.

## Open slots, end to end

`GET /api/providers/:id/slots?date=YYYY-MM-DD` → validate the date → load `visit_length` → availability rows for that weekday → booked times that day (not cancelled) → cut hours into `visit_length` slots, minus booked ones → `["09:00", "09:30", ...]`. Details in [API.md](API.md#open-slots).

## Security basics
- **Parameterized queries everywhere** (`$1`, `$2`), so user input is always data, never SQL.
- **Secrets stay in `server/.env`**, which is gitignored.
- **Passwords are stored only as hashes** (bcryptjs), and ten wrong ones mean a 15 minute wait.
- **Security headers** come from helmet, including a content security policy.
- **Roles are checked in the API**, not just hidden in the UI: a patient calling a staff route gets 403.

## Running locally
See the [README](../README.md#run-it-locally-windows-powershell).
