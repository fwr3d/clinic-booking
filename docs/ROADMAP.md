# Roadmap

Backend done by Dec 31, frontend by Jan 12, live by Jan 24, 2027. Dates are targets.

```
Dec 10 ─ Plan and design ✓
Dec 11 ─ Database and setup ✓
Dec 12 ─────────── Backend API (now) ──────────── Dec 31
Dec 22 ─────────── Frontend ─────────────────── Jan 12
                                     Jan 13 ── Ship it ── Jan 24
                                          Jan 18 ── Name, logo, domain ── Feb 7
                                               Jan 24 ── Resume and interviews ── Feb 7
```

## 1. Plan and design (done)
- [x] Pick the idea and stack
- [x] Design and approve the v1 screens
- [x] Lock the v1 feature list

## 2. Database and setup (done)
- [x] Design the 4 tables, data types and double-booking rule
- [x] Postgres 19 locally, public repo
- [x] `db/schema.sql` and `db/seed.sql`

## 3. Backend API (in progress, by Dec 31)
- [x] Express + TypeScript skeleton, `pg` pool, `.env`
- [x] Seed script with 4 providers and weekly hours
- [x] `GET /api/providers` and `GET /api/providers/:id`
- [ ] `GET /api/providers/:id/slots` (input checks, hours and booked times done; slot cutting left)
- [ ] Filter providers by specialty
- [ ] `POST /api/bookings`, catching the unique-index error as "slot taken"
- [ ] My visits: list, cancel, reschedule
- [ ] Staff schedule for today and check-in
- [ ] Demo login, password hashing, role guard
- [ ] Validation, error handling, a few API tests

## 4. Frontend (Dec 22 – Jan 12)
- [x] Vite + React + TypeScript app, providers page wired to the API
- [x] Restyle to the approved design (navy, Geist, Halfway logo, no name)
- [ ] Login screen with demo patient and staff buttons
- [ ] Provider cards with filters
- [ ] Booking flow: day, open time, confirm
- [ ] My visits: cancel and reschedule
- [ ] Staff schedule with check-in
- [ ] Loading, empty and error states; mobile pass

## 5. Ship it (Jan 13 – 24)
- [ ] Hosted Postgres
- [ ] Deploy frontend and API, set env vars
- [ ] GitHub Actions: type check and tests on every push
- [ ] README with screenshots, demo logins and an ER diagram
- [ ] Check every flow on the live site

## 6. Name, logo and domain (optional, by Feb 7)
- [ ] Final app name
- [x] Real logo: Halfway (replaces the Capsule placeholder)
- [ ] Free domain through the GitHub Student Pack

## 7. After v1, in order
1. FHIR endpoint: slots and bookings as FHIR `Slot` / `Appointment` resources
2. Audit log: who viewed or changed each booking
3. Tests for the booking rules (no double booking, cancelled slots reopen, no slots on days off)
4. Email reminders
5. Providers edit their own hours
6. Waitlist
