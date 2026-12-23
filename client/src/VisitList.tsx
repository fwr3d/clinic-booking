import { useRef, useState } from 'react'
import Portrait from './Portrait.tsx'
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
  // Buttons swap places when we ask, so keyboard focus has to be moved by hand.
  const [kept, setKept] = useState<number | null>(null)
  const upcomingTab = useRef<HTMLButtonElement>(null)

  function show(next: 'upcoming' | 'past') {
    setTab(next)
    setAsking(null)
    setKept(null)
  }

  const isUpcoming = (v: Visit) => v.status === 'booked' && new Date(v.start_time) > new Date()
  const upcoming = visits.filter(isUpcoming)
  const past = visits.filter((v) => !isUpcoming(v)).reverse()
  const shown = tab === 'upcoming' ? upcoming : past

  return (
    <main>
      <div className="band">
        <div className="wrap title-row">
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
      </div>

      <div className="wrap">
        <div className="tabs" role="group" aria-label="Which visits to show">
          <button
            ref={upcomingTab}
            type="button"
            aria-pressed={tab === 'upcoming'}
            onClick={() => show('upcoming')}
          >
            Upcoming ({upcoming.length})
          </button>
          <button type="button" aria-pressed={tab === 'past'} onClick={() => show('past')}>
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
                <Portrait name={v.name} />
                <div className="visit-text">
                  <h2>
                    {toDayText(date)} at {time}
                  </h2>
                  <p>{v.name}</p>
                  {asking === v.id && <p className="ask">Cancel this visit? The time opens up for others.</p>}
                </div>
                {!isUpcoming(v) && <span className="badge">{badges[v.status]}</span>}
                {isUpcoming(v) &&
                  (asking === v.id ? (
                    <div key="ask" className="visit-actions">
                      <button
                        type="button"
                        className="button"
                        autoFocus
                        onClick={() => {
                          setKept(v.id)
                          setAsking(null)
                        }}
                      >
                        Keep it
                      </button>
                      <button
                        type="button"
                        className="button dark"
                        onClick={() => {
                          setAsking(null)
                          setKept(null)
                          upcomingTab.current?.focus()
                          onCancel(v.id)
                        }}
                      >
                        Yes, cancel
                      </button>
                    </div>
                  ) : (
                    <div key="actions" className="visit-actions">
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
                        autoFocus={kept === v.id}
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
      </div>
    </main>
  )
}
