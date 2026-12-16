import { useEffect, useState } from 'react'
import Logo from './Logo.tsx'

type Provider = {
  id: number
  name: string
  specialty: string
  bio: string | null
  visit_length: number
}

function initials(name: string) {
  return name
    .replace(/^Dr\.\s*/, '')
    .split(' ')
    .map((part) => part[0])
    .join('')
}

export default function App() {
  const [providers, setProviders] = useState<Provider[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/providers')
      .then((res) => {
        if (!res.ok) throw new Error()
        return res.json()
      })
      .then(setProviders)
      .catch(() => setError('Could not load doctors. Is the server running?'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="page">
      <header className="header">
        <a href="/" className="logo logo-hover" aria-label="Home">
          <Logo size={28} motion="arrive" />
        </a>
      </header>

      <main className="main">
        <h1>Book a visit</h1>
        <p className="lead">Pick a doctor to see their open times.</p>

        {loading && (
          <p className="status loading">
            <Logo size={24} motion="breathe" />
            Loading doctors…
          </p>
        )}
        {error && <p className="status error">{error}</p>}
        {!loading && !error && providers.length === 0 && (
          <p className="status">No doctors yet.</p>
        )}

        <ul className="grid">
          {providers.map((p, i) => (
            <li key={p.id} className="card" style={{ animationDelay: `${i * 80}ms` }}>
              <div className="avatar">{initials(p.name)}</div>
              <div className="card-body">
                <h2>{p.name}</h2>
                <p className="specialty">{p.specialty}</p>
                {p.bio && <p className="bio">{p.bio}</p>}
                <span className="badge">{p.visit_length} min visits</span>
              </div>
            </li>
          ))}
        </ul>
      </main>
    </div>
  )
}
