import { useEffect, useRef, useState, type FormEvent } from 'react'
import Logo from './Logo.tsx'
import Portrait from './Portrait.tsx'
import { getSlots, openDays, toClock, toDateText, toDayText, type Provider } from './slots.ts'

// The message under a doctor after something happened.
type Note =
  | { kind: 'booked'; bookingId: number; text: string }
  | { kind: 'moved'; text: string }
  | { kind: 'taken'; text: string }
  | { kind: 'error'; text: string }

type Filters = { specialty: string; name: string; day: string }

const WEEKS_AHEAD = 8

// Every doctor with a week of open times. With an onlyId it shows one doctor,
// and with a moveId, picking a time moves that visit instead of booking a new one.
type Props = { onlyId?: number; moveId?: number; onSignedOut: () => void }

export default function Doctors({ onlyId, moveId, onSignedOut }: Props) {
  const [providers, setProviders] = useState<Provider[] | null>(null)
  const [specialties, setSpecialties] = useState<string[]>([])
  const [filters, setFilters] = useState<Filters>({ specialty: '', name: '', day: '' })
  const [week, setWeek] = useState(0)
  // Open times for each doctor and week, under keys like "3/0". null means they failed to load.
  const [slots, setSlots] = useState<Record<string, string[][] | null>>({})
  // undefined: open the first day that has times. null: everything closed.
  const [picked, setPicked] = useState<{ id: number; day: number } | null | undefined>(undefined)
  const [time, setTime] = useState('')
  const [note, setNote] = useState<(Note & { id: number }) | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const panel = useRef<HTMLDivElement>(null)

  const days = openDays(week)

  useEffect(() => {
    let stale = false
    const query = filters.specialty ? `?specialty=${encodeURIComponent(filters.specialty)}` : ''
    fetch(`/api/providers${query}`)
      .then((res) => {
        if (!res.ok) throw new Error()
        return res.json()
      })
      .then((list: Provider[]) => {
        if (stale) return
        setError('')
        setProviders(onlyId ? list.filter((p) => p.id === onlyId) : list)
        // The full list tells us which specialties to offer.
        if (!filters.specialty) setSpecialties([...new Set(list.map((p) => p.specialty))])
      })
      .catch(() => !stale && setError('Could not load doctors. Please refresh the page.'))
    return () => {
      stale = true
    }
  }, [filters.specialty, onlyId])

  useEffect(() => {
    let stale = false
    for (const p of providers ?? []) {
      loadWeek(p.id, week)
        .then((times) => !stale && setSlots((all) => ({ ...all, [`${p.id}/${week}`]: times })))
        .catch(() => !stale && setSlots((all) => ({ ...all, [`${p.id}/${week}`]: null })))
    }
    return () => {
      stale = true
    }
  }, [providers, week])

  // On a phone the confirm button can be below the screen, so bring it into view.
  useEffect(() => {
    if (!time && !note) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    panel.current?.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' })
  }, [time, note])

  const timesFor = (id: number) => slots[`${id}/${week}`]
  const loaded = providers?.every((p) => timesFor(p.id) !== undefined) ?? false
  const shown = (providers ?? []).filter(
    (p) =>
      p.name.toLowerCase().includes(filters.name) &&
      (filters.day === '' || timesFor(p.id) === null || (timesFor(p.id)?.[Number(filters.day)].length ?? 0) > 0),
  )

  function firstOpen() {
    if (!loaded) return null
    for (const p of shown) {
      const times = timesFor(p.id)
      if (!times) continue
      const day = filters.day === '' ? times.findIndex((t) => t.length > 0) : Number(filters.day)
      if (day !== -1) return { id: p.id, day }
    }
    return null
  }
  const open = picked === undefined ? firstOpen() : picked

  function reset() {
    setPicked(undefined)
    setTime('')
    setNote(null)
  }

  function search(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setFilters({
      specialty: String(form.get('specialty')),
      name: String(form.get('name')).trim().toLowerCase(),
      day: String(form.get('day')),
    })
    reset()
  }

  function changeWeek(next: number) {
    setWeek(next)
    reset()
  }

  function pickDay(id: number, day: number) {
    setPicked(open?.id === id && open.day === day ? null : { id, day })
    setTime('')
    setNote(null)
  }

  // Load one doctor's times again after a booking changes them.
  async function refresh(id: number) {
    const times = await loadWeek(id, week).catch(() => null)
    if (times) setSlots((all) => ({ ...all, [`${id}/${week}`]: times }))
  }

  async function confirm(p: Provider, date: Date) {
    setBusy(true)
    const start_time = `${toDateText(date)}T${time}`
    const text = `${p.name}, ${toDayText(date)} at ${toClock(time)}`
    try {
      const res = await fetch(moveId ? `/api/bookings/${moveId}/reschedule` : '/api/bookings', {
        method: moveId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(moveId ? { start_time } : { provider_id: p.id, start_time }),
      })
      if (res.status === 401) return onSignedOut()
      const data = await res.json()
      if (res.ok) {
        setNote(
          moveId
            ? { id: p.id, kind: 'moved', text }
            : { id: p.id, kind: 'booked', bookingId: data.booking.id, text },
        )
      } else if (data.error?.includes('pick another')) {
        // Someone else got it first: 409 in the same moment, 400 a little earlier.
        setNote({ id: p.id, kind: 'taken', text: toClock(time) })
      } else {
        // For example, the visit was already cancelled.
        setNote({ id: p.id, kind: 'error', text: data.error ?? 'Could not save that time. Please try again.' })
      }
      setTime('')
      await refresh(p.id)
    } catch {
      setTime('')
      setNote({ id: p.id, kind: 'error', text: 'Could not save that time. Please try again.' })
    } finally {
      setBusy(false)
    }
  }

  async function undo(id: number, bookingId: number) {
    setBusy(true)
    try {
      const res = await fetch(`/api/bookings/${bookingId}/cancel`, { method: 'PATCH' })
      if (res.status === 401) return onSignedOut()
      if (!res.ok) throw new Error()
      setNote(null)
      await refresh(id)
    } catch {
      setNote({ id, kind: 'error', text: 'Could not undo that booking. It is still booked.' })
    } finally {
      setBusy(false)
    }
  }

  const count = shown.length === 1 ? '1 doctor' : `${shown.length} doctors`

  return (
    <main>
      <div className="band">
        <div className="wrap">
          {onlyId ? (
            <>
              <a href={moveId ? '#/visits' : '#/'} className="back">
                {moveId ? 'Back to my visits' : 'Back to all doctors'}
              </a>
              <h1>{moveId ? 'Pick a new time' : 'Book a visit'}</h1>
              {moveId && <p className="lead">You keep your old time until you confirm the new one.</p>}
            </>
          ) : (
            <>
              <h1>Book a visit with one of our doctors</h1>
              <form className="search" onSubmit={search}>
                <label>
                  Specialty
                  <select name="specialty">
                    <option value="">All specialties</option>
                    {specialties.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Doctor
                  <input name="name" placeholder="Any doctor" autoComplete="off" />
                </label>
                <label>
                  Day
                  <select name="day">
                    <option value="">Any day</option>
                    {days.map((d, i) => (
                      <option key={i} value={i}>
                        {toDayText(d)}
                      </option>
                    ))}
                  </select>
                </label>
                <button className="button navy">Find times</button>
              </form>
            </>
          )}
        </div>
      </div>

      <div className="wrap">
        {error ? (
          <p className="status error" role="alert">
            {error}
          </p>
        ) : !providers || (filters.day !== '' && !loaded) ? (
          <p className="status loading">
            <Logo size={24} motion="breathe" />
            Finding open times…
          </p>
        ) : (
          <>
            <div className="week">
              <h2 aria-live="polite">
                {onlyId
                  ? 'Open times'
                  : filters.day === ''
                    ? count
                    : `${count} open on ${toDayText(days[Number(filters.day)])}`}
              </h2>
              <span>
                {toDayText(days[0])} to {toDayText(days[5])}
              </span>
              <button type="button" className="button" disabled={week === 0} onClick={() => changeWeek(week - 1)}>
                Earlier
              </button>
              <button
                type="button"
                className="button"
                disabled={week === WEEKS_AHEAD}
                onClick={() => changeWeek(week + 1)}
              >
                Later
              </button>
            </div>

            {shown.length === 0 && (
              <div className="empty">
                <h3>{onlyId ? 'We could not find that doctor' : 'No doctors match that search'}</h3>
                <p>{onlyId ? 'Go back and choose another one.' : 'Try another day, or choose all specialties.'}</p>
              </div>
            )}

            {shown.map((p) => {
              const times = timesFor(p.id)
              const day = open?.id === p.id ? open.day : null
              const here = note?.id === p.id ? note : null
              return (
                <article key={p.id} className="doctor">
                  <div className="doctor-info">
                    <Portrait name={p.name} />
                    <div>
                      <h3>{p.name}</h3>
                      <p>
                        {p.specialty}, {p.visit_length} minute visits
                      </p>
                      {p.bio && <p className="bio">{p.bio}</p>}
                    </div>
                  </div>

                  {times === null ? (
                    <div className="panel no-times" role="alert">
                      <p>
                        <b>Could not load these times</b>
                      </p>
                      <button type="button" className="button" onClick={() => refresh(p.id)}>
                        Try again
                      </button>
                    </div>
                  ) : (
                    <div className="days">
                      {days.map((d, i) => {
                        const open = times?.[i].length ?? 0
                        return (
                          <button
                            key={toDateText(d)}
                            type="button"
                            className="day"
                            disabled={open === 0}
                            aria-expanded={day === i}
                            onClick={() => pickDay(p.id, i)}
                          >
                            <b>{d.toLocaleDateString('en-US', { weekday: 'short' })}</b>
                            <span>{d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                            <span className="open">{!times ? '…' : open > 0 ? `${open} open` : 'None'}</span>
                          </button>
                        )
                      })}
                    </div>
                  )}

                  {(day !== null || here) && times && (
                    <div className="times">
                      {day !== null && (
                        <>
                          <h4>{toDayText(days[day])}</h4>
                          {times[day].length === 0 && <p>No open times left this day.</p>}
                          <div className="slots">
                            {times[day].map((t) => (
                              <button
                                key={t}
                                type="button"
                                className="slot"
                                aria-pressed={t === time}
                                disabled={busy}
                                onClick={() => {
                                  setPicked({ id: p.id, day })
                                  setTime(t)
                                  setNote(null)
                                }}
                              >
                                {toClock(t)}
                              </button>
                            ))}
                          </div>
                        </>
                      )}

                      {day !== null && time && (
                        <div className="panel" ref={panel}>
                          <p>
                            <b>
                              {toDayText(days[day])} at {toClock(time)}
                            </b>
                            {p.name}
                          </p>
                          <button
                            type="button"
                            className="button navy"
                            disabled={busy}
                            onClick={() => confirm(p, days[day])}
                          >
                            {busy ? 'Saving…' : moveId ? 'Move visit' : 'Confirm booking'}
                          </button>
                        </div>
                      )}

                      {here && (
                        <div className="panel" ref={panel} role={here.kind === 'booked' || here.kind === 'moved' ? 'status' : 'alert'}>
                          {here.kind !== 'error' && (
                            <Logo size={36} motion={here.kind === 'taken' ? 'nope' : 'snap'} />
                          )}
                          {here.kind === 'taken' ? (
                            <p>
                              <b>{here.text} was just taken</b>
                              Pick another time. The rest are still open.
                            </p>
                          ) : here.kind === 'error' ? (
                            <p>
                              <b>{here.text}</b>
                            </p>
                          ) : (
                            <p>
                              <b>{here.kind === 'moved' ? 'Your visit was moved' : "You're booked"}</b>
                              {here.text}
                            </p>
                          )}
                          {here.kind === 'booked' && (
                            <button
                              type="button"
                              className="button"
                              disabled={busy}
                              onClick={() => undo(p.id, here.bookingId)}
                            >
                              Undo
                            </button>
                          )}
                          {(here.kind === 'booked' || here.kind === 'moved') && (
                            <a href="#/visits" className="button navy">
                              My visits
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </article>
              )
            })}
          </>
        )}
      </div>
    </main>
  )
}

function loadWeek(id: number, week: number) {
  return Promise.all(openDays(week).map((day) => getSlots(id, day)))
}
