# Design

It should look like a real healthcare company: calm, clear, and quick to book with. Open times are right in the list of doctors, so a visit takes three clicks: a day, a time, confirm. Approved 2026-12-23. It replaces the first design (white cards, pill buttons, a separate page for picking a time).

Tokens in code: [`client/src/tokens.css`](../client/src/tokens.css). Logo: [`Logo.tsx`](../client/src/Logo.tsx). Doctor portraits: [`Portrait.tsx`](../client/src/Portrait.tsx).

## Rules
- One accent color, navy. Light blue means "open", grey means "nothing here".
- Rows with thin lines, not boxes inside boxes.
- Only show what the app really has: no made-up ratings, reviews or insurance.
- Buttons, days and times are at least 44px tall, so they are easy to tap.
- Every page has loading, empty and error states, and works down to 320px wide.
- `prefers-reduced-motion` turns every animation off.
- "Clinic Booking" is a working name.

## Color

| Token | Hex | Use |
| --- | --- | --- |
| `--bg` | `#FFFFFF` | Page background |
| `--wash` | `#EEF3FB` | The strip at the top of each page, confirm and booked messages |
| `--ink` | `#1E2740` | Text |
| `--muted` | `#59627A` | Secondary text |
| `--navy` | `#14286B` | Headings, main buttons, the selected day and time |
| `--navy-dark` | `#0D1D54` | Main button hover |
| `--blue` | `#2F6BFF` | Right half of the logo, focus outline |
| `--open` | `#E2EBFD` | A day with open times, badges |
| `--open-hover` | `#CFDDFB` | Hover on an open day |
| `--line` | `#DBE1EC` | Lines between rows |
| `--line-strong` | `#B9C7E4` | Borders on buttons, times and the search bar |
| `--disabled-bg`, `--disabled-ink` | `#F5F6F9`, `#697186` | A day with nothing open |

## Type
Hanken Grotesk 400 to 700, falling back to `system-ui`.

| Role | Size | Weight |
| --- | --- | --- |
| Sign-in title | 48px (36px on small screens) | 600 |
| Page title | 34px (27px on phones) | 600 |
| Doctor name | 20px | 600 |
| Body | 16px | 400 |
| Days and times | 15px | 500 to 600 |

## Shape
Content is at most 1160px wide. Buttons, days and times have a 7px radius, and the search bar 10px. Portraits are round.

## Logo: Halfway
A circle cut top to bottom. The navy left half (`#14286B`) sits higher and the blue right half (`#2F6BFF`) sits lower: the patient and the clinic each coming halfway. No letters. When a booking is confirmed the halves slide shut. Chosen 2026-12-15 (variant 04, "Side by Side"). Also the favicon.

`<Logo size motion />`. Each motion belongs to one moment. Change a one-shot motion's `key` to replay it.

| Motion | When | Timing | Status |
| --- | --- | --- | --- |
| `arrive` | Header mark on page load. Halves slide in from above and below | Once, 0.8s | In use |
| Rock (`.logo-hover`) | Hovering the header mark. A small nod | 0.45s | In use |
| `breathe` | Loading. Halves drift apart and back | Loop, 1.1s each way | In use (every page) |
| `trade` | Loader alternative. Half turns swap navy and blue | Loop, 1.6s | Spare |
| `pass` | Day changed in the day picker | Once, 0.4s | Spare |
| `nope` | The picked slot was just taken | Once, 0.5s | In use |
| `snap` | Booked and moved messages. Halves meet with an overshoot, a ring pulses out, stays shut | 0.6s snap, 0.9s ring | In use |
| `ping` | A reminder is due | Once, 0.8s | Spare |
| `open` | The navy half lifts like a lid | Once, 0.6s | Spare |

## Screens

| Screen | Who | What's on it |
| --- | --- | --- |
| Sign in | Visitor | What the app does, demo logins, the doctors |
| Find a doctor | Patient | Search by specialty, doctor and day. Each doctor shows six days with how many times are open. Pick a day, then a time, then confirm |
| Pick a new time | Patient | The same page with one doctor, for moving a visit |
| My visits | Patient | Upcoming and past visits with cancel and reschedule |
| Today's schedule | Staff | A table of every visit today in time order, with Check in buttons |
