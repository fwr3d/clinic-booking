import { useState } from 'react'
import Portrait from './Portrait.tsx'

export type Role = 'patient' | 'staff'

// Public demo accounts, created by the seed script.
const accounts: { role: Role; title: string; text: string }[] = [
  {
    role: 'patient',
    title: 'Continue as patient',
    text: 'Find a doctor, book a time, manage your visits',
  },
  {
    role: 'staff',
    title: 'Continue as staff',
    text: "See today's schedule and check patients in",
  },
]

const team = [
  { name: 'Dr. Maya Patel', specialty: 'Family Medicine' },
  { name: 'Dr. James Okafor', specialty: 'Dermatology' },
  { name: 'Dr. Elena Ruiz', specialty: 'Pediatrics' },
  { name: 'Dr. Sam Lee', specialty: 'Physical Therapy' },
]

export default function SignIn({ onSignIn }: { onSignIn: (role: Role) => void }) {
  const [pending, setPending] = useState<Role | null>(null)
  const [error, setError] = useState('')

  async function signIn(role: Role) {
    setPending(role)
    setError('')
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: `${role}@demo.com`, password: 'demo123' }),
      })
      if (!res.ok) throw new Error()
      const user = await res.json()
      onSignIn(user.role)
    } catch {
      setError('Could not sign in. Please try again.')
      setPending(null)
    }
  }

  return (
    <main className="band">
      <div className="wrap signin">
        <div>
          <h1>Book your next doctor visit</h1>
          <p className="lead">
            See who is open this week and pick a time that works. This is a demo with sample data, so
            choose who you want to be.
          </p>

          <div className="accounts">
            {accounts.map((a) => (
              <button
                key={a.role}
                type="button"
                className={`account ${a.role}`}
                disabled={pending !== null}
                onClick={() => signIn(a.role)}
              >
                <b>{a.title}</b>
                <span>{pending === a.role ? 'Signing in…' : a.text}</span>
              </button>
            ))}
          </div>

          {error && (
            <p className="status error" role="alert">
              {error}
            </p>
          )}
        </div>

        <section className="team">
          <h2>Our doctors</h2>
          <ul>
            {team.map((d) => (
              <li key={d.name}>
                <Portrait name={d.name} />
                <div>
                  <b>{d.name}</b>
                  <span>{d.specialty}</span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  )
}
