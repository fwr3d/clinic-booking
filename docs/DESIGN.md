# Design

Modern and clean: crisp white, near-black ink, one navy accent. Sans-serif only. Motion is functional (loading, picking, confirming), never decorative splash screens. Approved 2026-12-11.

Tokens in code: [`client/src/tokens.css`](../client/src/tokens.css). Logo component: [`client/src/Logo.tsx`](../client/src/Logo.tsx), motions in [`client/src/logo.css`](../client/src/logo.css).

## Rules
- Sans-serif only (Geist). No serif fonts, no cream or warm palettes, no novelty styles.
- One accent color (navy). Light navy tints are fine in the UI.
- **No app name anywhere in the UI** until a name is chosen. The header shows only the Halfway mark.
- Respect `prefers-reduced-motion`: every animation turns off.

## Color

| Token | Hex | Use |
| --- | --- | --- |
| `--bg` | `#FFFFFF` | Page and card background |
| `--ink` | `#0B0B0F` | Text, dark buttons, the confirm bar |
| `--navy` | `#14286B` | The accent: selected day and time, avatars, primary actions |
| `--blue` | `#2F6BFF` | Halfway's right half, confirm ring |
| `--navy-tint` | `#ECEEF3` | Soft badges ("Next open: Today 2:30 PM") |
| `--navy-ink` | `#101F55` | Text on navy tint |
| `--muted` | `#6B6B76` | Secondary text, nav links, section labels |
| `--line` | `#ECECEF` | Card borders, header divider |
| `--line-strong` | `#E4E4E7` | Unselected button borders |
| `--disabled-bg` | `#F4F4F6` | Taken time slot background |
| `--disabled-ink` | `#A1A1AA` | Taken time slot text |

## Type
Geist 400 / 500 / 600 / 700, falling back to `system-ui`.

| Role | Size | Weight | Notes |
| --- | --- | --- | --- |
| Page title | 32px | 600 | letter-spacing −0.035em |
| Body | 16px | 400 | |
| Nav, buttons, slots | 14–15px | 500–600 | |
| Section label | 14px | 600 | Muted color ("Morning", "Afternoon") |
| Small meta | 11–13px | 400–600 | Day "12 open", badges |

## Shape and spacing

| Element | Radius | Size |
| --- | --- | --- |
| Header | — | 72px tall, 1px bottom border, 40px side padding |
| Content | — | max 1120px wide |
| Provider card | 26px | 24px padding |
| Avatar | 24px | 96px square |
| Day picker button | 20px | 84px tall |
| Time slot, badge, pill button | 999px (pill) | 52px tall (slot), 6 per row |
| Bottom bar | 22px | 800px wide, floating 28px from the bottom |

Hover ("lift"): move up 2px and add `0 10px 24px rgba(20,40,107,.12)`, 0.2s ease.

## Components

**Time slot**, three states:
- Open: white, ink text, `--line-strong` border.
- Selected: navy background, white text.
- Taken: `--disabled-bg`, `--disabled-ink`, dashed border, struck-through text, not clickable.

**Day picker:** a row of 6 equal buttons (Monday to Saturday) showing weekday, date number and how many times are open. Selected = navy.

**Confirm bar:** once a time is picked, an ink bar slides up from the bottom with "Dr. Maya Patel · Mon, Dec 14 at 9:30 AM" and a white "Confirm booking" pill.

**Booked toast:** replaces the bar. A white card with the Halfway mark snapping shut and a blue ring, "You're booked", the summary, and an Undo button.

## Logo: Halfway
A circle cut top to bottom. The navy left half (`#14286B`) sits higher and the blue right half (`#2F6BFF`) sits lower: the patient and the clinic each coming halfway. No letters. When a booking is confirmed the halves slide shut. Chosen 2026-12-15 (variant 04, "Side by Side"). Also the favicon.

`<Logo size motion />`. Each motion belongs to one moment. Change a one-shot motion's `key` to replay it.

| Motion | When | Timing | Status |
| --- | --- | --- | --- |
| `arrive` | Header mark on page load. Halves slide in from above and below | Once, 0.8s | In use |
| Rock (`.logo-hover`) | Hovering the header mark. A small nod | 0.45s | In use |
| `breathe` | Loading. Halves drift apart and back | Loop, 1.1s each way | In use ("Loading doctors…") |
| `trade` | Loader alternative. Half turns swap navy and blue | Loop, 1.6s | Spare |
| `pass` | Day changed in the day picker | Once, 0.4s | Ready for Pick a time |
| `nope` | The picked slot was just taken | Once, 0.5s | Ready for Pick a time |
| `snap` | Booked toast. Halves meet with an overshoot, a ring pulses out, stays shut | 0.6s snap, 0.9s ring | Ready for the booked toast |
| `ping` | A reminder is due | Once, 0.8s | Ready for My visits |
| `open` | Next to "Next open: Today 2:30 PM". The navy half lifts like a lid | Once, 0.6s | Ready for Providers |

## Motion

| Name | What it does | Timing |
| --- | --- | --- |
| Fade up | Sections rise 18px and fade in on load | 0.7s, `cubic-bezier(.2,.7,.2,1)`, staggered 80ms |
| Pop | Time slots scale in from 0.6 | 0.45s, staggered 30ms per slot |
| Bar up | Confirm bar and toast slide up from below | 0.5s, `cubic-bezier(.2,.8,.2,1)` |
| Logo motions | See the Logo table above | |

## Screens

| Screen | Who | What's on it |
| --- | --- | --- |
| Landing | Visitor | Hero with floating cards, "Try as patient" and "Try as staff" demo buttons |
| Sign in | Visitor | Demo login buttons |
| Providers | Patient | Provider cards with specialty filters and next open time |
| Pick a time | Patient | Provider header, day picker, Morning and Afternoon slot grids, confirm bar, booked toast |
| My visits | Patient | Upcoming and past visits with cancel and reschedule |
| Today's schedule | Staff | Every provider's visits for today in time order, with Check in buttons |

Every screen also needs loading, empty and error states, and a mobile layout.
