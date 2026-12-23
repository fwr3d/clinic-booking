import { useState } from 'react'
import { atClinic, toDayText } from './slots.ts'

export type Visit = {
  id: number
  provider_id?: number
  name: string
  start_time: string
  status: 'booked' | 'cancelled' | 'checked_in'
}

const badges = { booked: 'Booked', cancelled: 'Cancelled', checked_in: 'Checked in' }

type Props = { visits: Visit[]; error: string; onCancel: (id: number) => void }

// The look of the My visits page. Visits.tsx gives it the data.
export default function VisitList({ visits, error, onCancel }: Props) {
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming')
  const [asking, setAsking] = useState<number | null>(null)

  const isUpcoming = (v: Visit) => v.status === 'booked' && new Date(v.start_time) > new Date()
  const upcoming = visits.filter(isUpcoming)
  const past = visits.filter((v) => !isUpcoming(v)).reverse()
  const shown = tab === 'upcoming' ? upcoming : past

  return (
    <main className="main visits">
      <div className="title-row">
        <div>
          <h1>My visits</h1>
          <p className="lead">
            {upcoming.length > 0 ? `${upcoming.length} coming up.` : 'No upcoming visits.'}
          </p>
        </div>
        <a href="#/" className="button navy">
          Book a visit
        </a>
      </div>

      <div className="tabs" role="group" aria-label="Which visits to show">
        <button type="button" aria-pressed={tab === 'upcoming'} onClick={() => setTab('upcoming')}>
          Upcoming ({upcoming.length})
        </button>
        <button type="button" aria-pressed={tab === 'past'} onClick={() => setTab('past')}>
          Past ({past.length})
        </button>
      </div>

      {error && (
        <p className="status error" role="alert">
          {error}
        </p>
      )}

      {!error && shown.length === 0 && (
        <div className="empty">
          <h2>{tab === 'upcoming' ? 'Nothing coming up' : 'No past visits'}</h2>
          <p>Book a visit and it shows up here.</p>
        </div>
      )}

      <ul className="visit-list">
        {shown.map((v) => {
          const date = atClinic(v.start_time)
          const time = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
          return (
            <li key={v.id} className={`visit ${v.status}`}>
              <div className="visit-date" aria-hidden="true">
                <span>{date.toLocaleDateString('en-US', { month: 'short' })}</span>
                <b>{date.getDate()}</b>
              </div>
              <div className="visit-text">
                <h2>
                  {v.name} <span className="badge">{badges[v.status]}</span>
                </h2>
                <p>
                  {toDayText(date)} at {time}
                </p>
                {asking === v.id && <p className="ask">Cancel this visit? The time opens up for others.</p>}
              </div>
              {isUpcoming(v) &&
                (asking === v.id ? (
                  <div className="visit-actions">
                    <button type="button" className="button" onClick={() => setAsking(null)}>
                      Keep it
                    </button>
                    <button
                      type="button"
                      className="button dark"
                      onClick={() => {
                        setAsking(null)
                        onCancel(v.id)
                      }}
                    >
                      Yes, cancel
                    </button>
                  </div>
                ) : (
                  <div className="visit-actions">
                    {v.provider_id && (
                      <a
                        href={`#/doctors/${v.provider_id}?move=${v.id}`}
                        className="button"
                        aria-label={`Reschedule visit with ${v.name}`}
                      >
                        Reschedule
                      </a>
                    )}
                    <button
                      type="button"
                      className="button"
                      aria-label={`Cancel visit with ${v.name}`}
                      onClick={() => setAsking(v.id)}
                    >
                      Cancel
                    </button>
                  </div>
                ))}
            </li>
          )
        })}
      </ul>
    </main>
  )
}
