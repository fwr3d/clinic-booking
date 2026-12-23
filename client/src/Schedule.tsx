import { useEffect, useRef, useState } from 'react'
import Logo from './Logo.tsx'
import Portrait from './Portrait.tsx'
import { atClinic } from './slots.ts'

type Row = {
  id: number
  start_time: string
  status: 'booked' | 'checked_in'
  provider_name: string
  patient_name: string
}

const REFRESH_EVERY = 30_000

function todayText() {
  return atClinic().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
}

export default function Schedule({ onSignedOut }: { onSignedOut: () => void }) {
  const [rows, setRows] = useState<Row[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [today, setToday] = useState(todayText)
  const checkIns = useRef(0) // goes up with every check-in

  useEffect(() => {
    async function load() {
      const before = checkIns.current
      const res = await fetch('/api/schedule/today')
      if (res.status === 401) return onSignedOut()
      if (!res.ok) throw new Error()
      const latest = await res.json()
      // If someone was checked in while this loaded, it is already out of date.
      if (before !== checkIns.current) return
      setRows(latest)
      setToday(todayText())
    }
    load()
      .catch(() => setError("Could not load today's schedule. Please refresh the page."))
      .finally(() => setLoading(false))

    // Keep up with new bookings while the page is on screen. If one try fails, the next may work.
    const refresh = () => {
      if (!document.hidden) load().catch(() => {})
    }
    const timer = setInterval(refresh, REFRESH_EVERY)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [onSignedOut])

  async function checkIn(id: number) {
    checkIns.current++
    setSaving(id)
    setError('')
    try {
      const res = await fetch(`/api/bookings/${id}/check-in`, { method: 'PATCH' })
      if (res.status === 401) return onSignedOut()
      if (!res.ok) throw new Error()
      checkIns.current++
      setRows((all) => all.map((r) => (r.id === id ? { ...r, status: 'checked_in' } : r)))
    } catch {
      setError('Could not check that patient in. Refresh the page to see the latest schedule.')
    } finally {
      setSaving(null)
    }
  }

  const arrived = rows.filter((r) => r.status === 'checked_in').length

  return (
    <main>
      <div className="band">
        <div className="wrap">
          <h1>Today's schedule</h1>
          <p className="lead">
            {today}
            {rows.length > 0 && `. ${arrived} of ${rows.length} checked in.`}
          </p>
        </div>
      </div>

      <div className="wrap">
        {loading && (
          <p className="status loading">
            <Logo size={24} motion="breathe" />
            Loading the schedule…
          </p>
        )}
        {error && (
          <p className="status error" role="alert">
            {error}
          </p>
        )}
        {!loading && !error && rows.length === 0 && (
          <div className="empty">
            <h2>No visits today</h2>
            <p>
              {today.startsWith('Sunday')
                ? 'The clinic is closed on Sundays.'
                : 'New bookings for today show up here.'}
            </p>
          </div>
        )}

        {rows.length > 0 && (
          <table className="schedule">
            <thead>
              <tr>
                <th scope="col">Time</th>
                <th scope="col">Patient</th>
                <th scope="col">Doctor</th>
                <th scope="col">Arrival</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>
                    <time dateTime={r.start_time}>
                      {atClinic(r.start_time).toLocaleTimeString('en-US', {
                        hour: 'numeric',
                        minute: '2-digit',
                      })}
                    </time>
                  </td>
                  <td className="patient">{r.patient_name}</td>
                  <td>
                    <div className="with">
                      <Portrait name={r.provider_name} />
                      {r.provider_name}
                    </div>
                  </td>
                  <td>
                    {r.status === 'checked_in' ? (
                      <span className="badge">Checked in</span>
                    ) : (
                      <button
                        type="button"
                        className="button navy"
                        aria-label={`Check in ${r.patient_name}`}
                        disabled={saving === r.id}
                        onClick={() => checkIn(r.id)}
                      >
                        {saving === r.id ? 'Saving…' : 'Check in'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </main>
  )
}
