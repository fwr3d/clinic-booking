# Decisions

Every design decision and why, newest first.

| Date | Decision | Why |
| --- | --- | --- |
| 2026-12-23 | Redesign: open times shown in the list of doctors | The first design looked like a template and needed an extra page to book. Now people compare doctors and book in one place. Tradeoff: the page asks for six days per doctor at once |
| 2026-12-23 | Sessions stored in Postgres | In memory, every restart signed everyone out. Tradeoff: one small query per request |
| 2026-12-23 | One server sends the website and the API | Same address, so the login cookie just works and there is no CORS setup. Tradeoff: they can't be scaled separately |
| 2026-12-23 | All times use the clinic's time zone | A visit is at a place, so 9:00 means Indianapolis time on any server and for any visitor |
| 2026-12-12 | Use bcryptjs instead of bcrypt | bcrypt needs a native build, which fails on Windows ARM64. bcryptjs is pure JavaScript |
| 2026-12-12 | After v1, add FHIR, an audit log and tests before other extras | FHIR `Slot` and `Appointment` map almost directly to these tables, and audit logs are standard in healthcare software |
| 2026-12-11 | Double booking stopped by a partial unique index on bookings(provider_id, start_time), ignoring cancelled rows | Checking in code first leaves a race condition. The database accepts the first insert and rejects the second. Cancelled visits are kept as history, so they must not block the slot |
| 2026-12-11 | availability.day is an integer 0–6 (0 = Sunday); hours are `time`; booking times are `timestamptz`; visit_length in minutes | Matches JavaScript `getDay()` and Postgres `DOW`, can't hold typos, sorts in week order. Weekly hours have no date; a booking is one exact moment |
| 2026-12-11 | bookings.start_time is `timestamptz` | The clinic is on Eastern time but servers usually run on UTC. A bare "9:00" could show up as 4:00 AM |
| 2026-12-11 | Added password_hash, visit_length and created_at | Never store real passwords. Visit length differs by provider. created_at helps sorting and debugging |
| 2026-12-11 | Open times computed from weekly hours, not stored as rows | About 5 rows per provider instead of hundreds, and changing hours means editing one row. Cost: more logic in code |
| 2026-12-11 | One status column (booked, cancelled, checked_in) plus checked_in_by | Two true/false columns could store an impossible state. checked_in_by is an audit trail |
| 2026-12-11 | Providers get their own table, not role = provider in users | Providers don't sign in during v1, so users stays "accounts that sign in" with required email and password |
| 2026-12-11 | One users table with a role column | A new kind of person later needs no new table, sign-in checks one place, emails stay unique. Tradeoff: the API must check roles |
| 2026-12-11 | V1 locked to 5 features | Covers roles, double-booking prevention and booking changes, and fits about 4 weeks with time for tests and deploy |
| 2026-12-11 | UI: white, ink #0B0B0F and navy #14286B; Geist font; no app name yet | Modern, clean look; name and logo come later |
| 2026-12-11 | Demo logins and fake data, no real users | Recruiters can try it in one click |
