import { useEffect, useState } from 'react'
import Logo from './Logo.tsx'
import {
  addDays,
  getSlots,
  initials,
  thisMonday,
  toClock,
  toDateText,
  toDayText,
  type Provider,
} from './slots.ts'

type Day = { date: Date; slots: string[] }

// What the bar at the bottom is showing.
type Bar =
  | { kind: 'none' }
  | { kind: 'taken'; time: string }
  | { kind: 'booked'; id: number; summary: string }
  | { kind: 'error'; text: string }

const WEEKS_AHEAD = 8

// Monday to Saturday, because one doctor works Saturdays.
function loadWeek(providerId: number, week: number): Promise<Day[]> {
  const monday = addDays(thisMonday(), week * 7)
  return Promise.all(
    [0, 1, 2, 3, 4, 5].map(async (n) => {
      const date = addDays(monday, n)
      return { date, slots: await getSlots(providerId, date) }
    }),
  )
}

type Props = { providerId: number; onSignedOut: () => void }

export default function PickTime({ providerId, onSignedOut }: Props) {
  const [provider, setProvider] = useState<Provider | null>(null)
  const [week, setWeek] = useState(0)
  const [days, setDays] = useState<Day[]>([])
  const [dayIndex, setDayIndex] = useState(0)
  const [time, setTime] = useState('')
  const [bar, setBar] = useState<Bar>({ kind: 'none' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch(`/api/providers/${providerId}`)
      .then((res) => {
        if (!res.ok) throw new Error()
        return res.json()
      })
      .then(setProvider)
      .catch(() => setError('Could not load this doctor. Please go back and try again.'))
  }, [providerId])

  useEffect(() => {
    let stale = false
    loadWeek(providerId, week)
      .then((loaded) => {
        if (stale) return
        // If this week is already over or full, start on the next one.
        if (week === 0 && loaded.every((d) => d.slots.length === 0)) {
          setWeek(1)
          return
        }
        setDays(loaded)
        setDayIndex(Math.max(0, loaded.findIndex((d) => d.slots.length > 0)))
      })
      .catch(() => !stale && setError('Could not load open times. Please try again.'))
    return () => {
      stale = true
    }
  }, [providerId, week])

  // Load the week again after a booking changes it, but stay on the same day.
  async function refresh() {
    setDays(await loadWeek(providerId, week).catch(() => days))
  }

  function changeWeek(next: number) {
    setTime('')
    setBar({ kind: 'none' })
    setWeek(next)
  }

  function pickDay(i: number) {
    setTime('')
    setBar({ kind: 'none' })
    setDayIndex(i)
  }

  async function confirm() {
    setBusy(true)
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider_id: providerId,
          start_time: `${toDateText(day.date)}T${time}`,
        }),
      })
      if (res.status === 401) return onSignedOut()
      if (res.status === 409 || res.status === 400) {
        // Someone else got it first: 409 in the same moment, 400 a little earlier.
        setBar({ kind: 'taken', time: toClock(time) })
      } else if (res.ok) {
        const { booking } = await res.json()
        setBar({ kind: 'booked', id: booking.id, summary })
      } else {
        throw new Error()
      }
      setTime('')
      await refresh()
    } catch {
      setBar({ kind: 'error', text: 'Could not book that time. Please try again.' })
    } finally {
      setBusy(false)
    }
  }

  async function undo(id: number) {
    setBusy(true)
    try {
      const res = await fetch(`/api/bookings/${id}/cancel`, { method: 'PATCH' })
      if (res.status === 401) return onSignedOut()
      if (!res.ok) throw new Error()
      setBar({ kind: 'none' })
      await refresh()
    } catch {
      setBar({ kind: 'error', text: 'Could not undo that booking. It is still booked.' })
    } finally {
      setBusy(false)
    }
  }

  const back = (
    <a href="#/" className="back">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M15 6l-6 6 6 6" />
      </svg>
      All doctors
    </a>
  )

  if (error) {
    return (
      <main className="main">
        {back}
        <p className="status error" role="alert">
          {error}
        </p>
      </main>
    )
  }

  const day = days[dayIndex]
  if (!provider || !day) {
    return (
      <main className="main">
        {back}
        <p className="status loading">
          <Logo size={24} motion="breathe" />
          Loading open times…
        </p>
      </main>
    )
  }

  const summary = `${provider.name} · ${toDayText(day.date)} at ${toClock(time || '00:00')}`
  const groups = [
    { label: 'Morning', slots: day.slots.filter((t) => t < '12:00') },
    { label: 'Afternoon', slots: day.slots.filter((t) => t >= '12:00') },
  ].filter((g) => g.slots.length > 0)

  return (
    <main className="main pick">
      {back}

      <section className="doctor">
        <div className="avatar">{initials(provider.name)}</div>
        <div>
          <h1>{provider.name}</h1>
          <p className="lead">
            {provider.specialty} · {provider.visit_length} min visits
          </p>
        </div>
      </section>

      <div className="week">
        <h2 className="label">
          Week of {days[0].date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        </h2>
        <button type="button" className="button" disabled={week === 0} onClick={() => changeWeek(week - 1)}>
          Earlier
        </button>
        <button type="button" className="button" disabled={week === WEEKS_AHEAD} onClick={() => changeWeek(week + 1)}>
          Later
        </button>
      </div>

      <div className="days">
        {days.map((d, i) => (
          <button
            key={toDateText(d.date)}
            type="button"
            className="day"
            aria-pressed={i === dayIndex}
            disabled={d.slots.length === 0}
            onClick={() => pickDay(i)}
          >
            <span>{d.date.toLocaleDateString('en-US', { weekday: 'short' })}</span>
            <b>{d.date.getDate()}</b>
            <span>{d.slots.length > 0 ? `${d.slots.length} open` : 'None'}</span>
          </button>
        ))}
      </div>

      {groups.length === 0 && (
        <div className="empty">
          <h2>No open times this day</h2>
          <p>Pick another day, or look at a later week.</p>
        </div>
      )}

      {groups.map((g) => (
        <section key={g.label + toDateText(day.date)}>
          <h2 className="label">{g.label}</h2>
          <div className="slots">
            {g.slots.map((t, i) => (
              <button
                key={t}
                type="button"
                className="slot"
                aria-pressed={t === time}
                style={{ animationDelay: `${i * 30}ms` }}
                onClick={() => {
                  setTime(t)
                  setBar({ kind: 'none' })
                }}
              >
                {toClock(t)}
              </button>
            ))}
          </div>
        </section>
      ))}

      {time && bar.kind !== 'error' ? (
        <div className="bar dark">
          <div className="bar-text">
            <span>Your visit</span>
            <b>{summary}</b>
          </div>
          <button type="button" className="button ghost" disabled={busy} onClick={() => setTime('')}>
            Change
          </button>
          <button type="button" className="button light" disabled={busy} onClick={confirm}>
            {busy ? 'Booking…' : 'Confirm booking'}
          </button>
        </div>
      ) : bar.kind === 'booked' ? (
        <div className="bar" role="status">
          <Logo size={44} motion="snap" />
          <div className="bar-text">
            <b>You're booked</b>
            <span>{bar.summary}</span>
          </div>
          <button type="button" className="button" disabled={busy} onClick={() => undo(bar.id)}>
            Undo
          </button>
          <a href="#/visits" className="button dark">
            My visits
          </a>
        </div>
      ) : bar.kind === 'taken' ? (
        <div className="bar" role="alert">
          <Logo size={40} motion="nope" />
          <div className="bar-text">
            <b>{bar.time} was just taken</b>
            <span>Pick another time. The rest are still open.</span>
          </div>
          <button type="button" className="button navy" onClick={() => setBar({ kind: 'none' })}>
            Pick again
          </button>
        </div>
      ) : bar.kind === 'error' ? (
        <div className="bar" role="alert">
          <div className="bar-text">
            <b>{bar.text}</b>
          </div>
          <button type="button" className="button navy" onClick={() => setBar({ kind: 'none' })}>
            OK
          </button>
        </div>
      ) : null}
    </main>
  )
}
