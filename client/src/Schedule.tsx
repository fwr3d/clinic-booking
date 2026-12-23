import { useEffect, useState } from 'react'
import Logo from './Logo.tsx'
import { atClinic } from './slots.ts'

type Row = {
  id: number
  start_time: string
  status: 'booked' | 'checked_in'
  provider_name: string
  patient_name: string
}

export default function Schedule({ onSignedOut }: { onSignedOut: () => void }) {
  const [rows, setRows] = useState<Row[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [today] = useState(() =>
    atClinic().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }),
  )

  useEffect(() => {
    async function load() {
      const res = await fetch('/api/schedule/today')
      if (res.status === 401) return onSignedOut()
      if (!res.ok) throw new Error()
      setRows(await res.json())
    }
    load()
      .catch(() => setError("Could not load today's schedule. Please refresh the page."))
      .finally(() => setLoading(false))
  }, [onSignedOut])

  async function checkIn(id: number) {
    setSaving(id)
    setError('')
    try {
      const res = await fetch(`/api/bookings/${id}/check-in`, { method: 'PATCH' })
      if (res.status === 401) return onSignedOut()
      if (!res.ok) throw new Error()
      setRows((all) => all.map((r) => (r.id === id ? { ...r, status: 'checked_in' } : r)))
    } catch {
      setError('Could not check that patient in. Refresh the page to see the latest schedule.')
    } finally {
      setSaving(null)
    }
  }

  const arrived = rows.filter((r) => r.status === 'checked_in').length

  return (
    <main className="main visits">
      <h1>Today's schedule</h1>
      <p className="lead">
        {today}
        {rows.length > 0 && ` · ${arrived} of ${rows.length} checked in`}
      </p>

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
          <p>New bookings for today show up here.</p>
        </div>
      )}

      <ul className="visit-list schedule">
        {rows.map((r) => (
          <li key={r.id} className="visit">
            <time className="visit-time" dateTime={r.start_time}>
              {atClinic(r.start_time).toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
              })}
            </time>
            <div className="visit-text">
              <h2>{r.patient_name}</h2>
              <p>{r.provider_name}</p>
            </div>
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
          </li>
        ))}
      </ul>
    </main>
  )
}
