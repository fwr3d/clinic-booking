# Database

PostgreSQL, 4 tables. Schema: [`db/schema.sql`](../db/schema.sql). Sample data: [`db/seed.sql`](../db/seed.sql).

```
users ──< bookings >── providers ──< availability
  └──────< bookings.checked_in_by
```

## Tables

### users
Everyone who signs in: patients and staff.

| Column | Type | Notes |
| --- | --- | --- |
| id | integer, identity | Primary key |
| name | text | Required |
| email | text | Required, unique |
| password_hash | text | Only a hash, never the password |
| role | text | `patient` or `staff` (CHECK) |
| created_at | timestamptz | Defaults to now |

### providers
The people patients book with. No login in v1.

| Column | Type | Notes |
| --- | --- | --- |
| id | integer, identity | Primary key |
| name | text | Required |
| specialty | text | Required |
| bio | text | Optional |
| visit_length | integer | Minutes per visit, > 0 (CHECK) |

### availability
Weekly working hours. One row = one stretch of hours, e.g. Monday 09:00–17:00. A lunch break = two rows.

| Column | Type | Notes |
| --- | --- | --- |
| id | integer, identity | Primary key |
| provider_id | integer | FK → providers.id |
| day | integer | 0 = Sunday … 6 = Saturday (CHECK 0–6) |
| start_time | time | Clock time, no date |
| end_time | time | Must be after start_time (CHECK) |

### bookings
One row per visit. Cancelled visits are kept as history.

| Column | Type | Notes |
| --- | --- | --- |
| id | integer, identity | Primary key |
| patient_id | integer | FK → users.id |
| provider_id | integer | FK → providers.id |
| start_time | timestamptz | The exact moment of the visit |
| status | text | `booked`, `cancelled` or `checked_in` (CHECK), default `booked` |
| checked_in_by | integer | FK → users.id, the staff member who checked the patient in |
| created_at | timestamptz | Defaults to now |

### session

Who is signed in right now. Managed by `connect-pg-simple`, so restarting the server doesn't sign anyone out.

## Double booking

```sql
CREATE UNIQUE INDEX one_booking_per_slot
  ON bookings (provider_id, start_time)
  WHERE status <> 'cancelled';
```

- A check in code ("is it free?" then "save") leaves a gap where two requests can both get in: a race condition. The database closes that gap by accepting the first insert and rejecting the second.
- The index is **partial**: cancelled rows don't count, so a cancelled time can be booked again.

## What the API enforces

Foreign keys only prove a user exists. The API makes sure `patient_id` is a patient and `checked_in_by` is staff, and lowercases emails at sign-up (UNIQUE is case-sensitive).
