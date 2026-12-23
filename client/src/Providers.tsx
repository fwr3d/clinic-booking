import { useEffect, useState } from 'react'
import Logo from './Logo.tsx'
import { getNextOpen, initials, type Provider } from './slots.ts'

export default function Providers() {
  const [providers, setProviders] = useState<Provider[]>([])
  const [specialties, setSpecialties] = useState<string[]>([])
  const [picked, setPicked] = useState('')
  const [search, setSearch] = useState('')
  const [nextOpen, setNextOpen] = useState<Record<number, string | null>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let stale = false
    const query = picked ? `?specialty=${encodeURIComponent(picked)}` : ''
    fetch(`/api/providers${query}`)
      .then((res) => {
        if (!res.ok) throw new Error()
        return res.json()
      })
      .then((list: Provider[]) => {
        if (stale) return
        setError('')
        setProviders(list)
        if (picked) return
        // The full list tells us which filters to show.
        setSpecialties([...new Set(list.map((p) => p.specialty))])
        for (const p of list) {
          getNextOpen(p.id)
            .then((next) => setNextOpen((all) => ({ ...all, [p.id]: next })))
            .catch(() => {})
        }
      })
      .catch(() => !stale && setError('Could not load doctors. Please try again.'))
      .finally(() => !stale && setLoading(false))
    return () => {
      stale = true
    }
  }, [picked])

  const shown = providers.filter((p) => p.name.toLowerCase().includes(search.trim().toLowerCase()))

  return (
    <main className="main">
      <div className="title-row">
        <div>
          <h1>Book a visit</h1>
          <p className="lead">Pick a doctor to see their open times.</p>
        </div>
        <input
          type="search"
          className="search"
          placeholder="Search by name"
          aria-label="Search doctors by name"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {specialties.length > 0 && (
        <div className="chips" role="group" aria-label="Filter by specialty">
          {['', ...specialties].map((s) => (
            <button
              key={s}
              type="button"
              className="chip"
              aria-pressed={picked === s}
              onClick={() => setPicked(s)}
            >
              {s || 'All'}
            </button>
          ))}
        </div>
      )}

      {loading && (
        <p className="status loading">
          <Logo size={24} motion="breathe" />
          Loading doctors…
        </p>
      )}
      {error && (
        <p className="status error" role="alert">
          {error}
        </p>
      )}
      {!loading && !error && shown.length === 0 && (
        <div className="empty">
          <h2>No doctors found</h2>
          <p>Try another name or specialty.</p>
        </div>
      )}

      {!error && (
        <ul className="grid">
          {shown.map((p, i) => (
            <li key={p.id} className="card" style={{ animationDelay: `${i * 80}ms` }}>
              <div className="card-top">
                <div className="avatar">{initials(p.name)}</div>
                <div>
                  <h2>{p.name}</h2>
                  <p className="specialty">
                    {p.specialty} · {p.visit_length} min visits
                  </p>
                </div>
              </div>
              <p className="bio">{p.bio}</p>
              <div className="card-bottom">
                {p.id in nextOpen && (
                  <span className="badge">
                    {nextOpen[p.id] ? `Next open: ${nextOpen[p.id]}` : 'Nothing open this week'}
                  </span>
                )}
                <a
                  href={`#/doctors/${p.id}`}
                  className="button dark"
                  aria-label={`See times for ${p.name}`}
                >
                  See times
                </a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
