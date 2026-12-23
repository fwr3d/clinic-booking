# API

Express + TypeScript, served at `http://localhost:3001`. All responses are JSON. Code: [`server/src/index.ts`](../server/src/index.ts).

## Endpoints

| Status | Method | Path | What it does |
| --- | --- | --- | --- |
| Done | GET | `/api/health` | Checks the API can reach the database |
| Done | GET | `/api/providers?specialty=` | Lists all providers, or only one specialty (optional, trimmed) |
| Done | GET | `/api/providers/:id` | One provider, 404 if missing |
| Done | GET | `/api/providers/:id/slots?date=YYYY-MM-DD` | Open times for that provider on that day |
| Done | POST | `/api/bookings` | Book a slot; a clash with the unique index returns "that time was just taken" |
| Done | GET | `/api/bookings/mine` | Your own visits with the doctor's name, soonest first (login required) |
| Done | PATCH | `/api/bookings/:id/cancel` | Cancel your own visit (frees the time) |
| Done | PATCH | `/api/bookings/:id/reschedule` | Move your own visit to another open time |
| Done | GET | `/api/schedule/today` | Staff: every provider's visits today |
| Done | PATCH | `/api/bookings/:id/check-in` | Staff: mark a patient checked in |
| Done | POST | `/api/auth/login` | Sign in (passwords hashed with bcryptjs) |
| Done | GET | `/api/auth/me` | Who is logged in (401 if nobody) |
| Done | POST | `/api/auth/logout` | Sign out (ends the session) |

## Errors

| Code | When | Body |
| --- | --- | --- |
| 400 | Bad input, e.g. broken JSON or a malformed date | `{ "error": "date must be YYYY-MM-DD" }` |
| 401 | Not signed in, or wrong email or password | `{ "error": "Please log in" }` |
| 403 | Signed in but not allowed (e.g. a patient on a staff page) | `{ "error": "..." }` |
| 404 | The thing doesn't exist | `{ "error": "Provider not found" }` |
| 409 | Slot already taken, or the visit is no longer `booked` | `{ "error": "..." }` |
| 413 | The request body is over 100 KB | `{ "error": "That request is too large" }` |
| 429 | Ten wrong passwords in 15 minutes | `{ "error": "Too many wrong passwords. Please try again in 15 minutes." }` |
| 500 | Something unexpected broke; details go to the server log only | `{ "error": "Something went wrong. Please try again." }` |

## Open slots

`GET /api/providers/1/slots?date=2026-12-14`

1. Validate `date` (400) and load the provider's `visit_length` (404 if missing).
2. Get the provider's availability for that weekday: `EXTRACT(DOW FROM date)` gives 0 = Sunday … 6 = Saturday, matching `availability.day`.
3. Get start times already booked that day where `status <> 'cancelled'`.
4. Cut each availability window into `visit_length` pieces and drop the booked ones.

Example: Dr. Patel works Monday 09:00–17:00 with 30-minute visits, and 10:00 is booked:

```json
["09:00", "09:30", "10:30", "11:00", "...", "16:30"]
```

A day with no hours returns `[]`.
