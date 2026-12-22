import { useState } from 'react'
import Logo from './Logo.tsx'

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

const icon = { width: 26, height: 26, viewBox: '0 0 24 24', fill: 'none', strokeWidth: 2, 'aria-hidden': true }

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
    <main className="signin">
      <h1>Sign in</h1>
      <p className="lead">
        This is a demo, so pick who you want to be. Each one is a real account with its own
        permissions.
      </p>

      <div className="accounts">
        {accounts.map((a) => (
          <button
            key={a.role}
            type="button"
            className="account"
            disabled={pending !== null}
            onClick={() => signIn(a.role)}
          >
            <span className={`account-icon ${a.role}`}>
              {a.role === 'patient' ? (
                <svg {...icon} stroke="currentColor">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
                </svg>
              ) : (
                <svg {...icon} stroke="currentColor">
                  <rect x="4" y="5" width="16" height="15" rx="3" />
                  <path d="M8 3v4M16 3v4M4 10h16M9 15l2 2 4-4" />
                </svg>
              )}
            </span>
            <span className="account-text">
              <b>{a.title}</b>
              <span>{pending === a.role ? 'Signing in…' : a.text}</span>
            </span>
            {pending === a.role ? (
              <Logo size={22} motion="breathe" />
            ) : (
              <svg {...icon} width={20} height={20} stroke="currentColor" className="chevron">
                <path d="M9 6l6 6-6 6" />
              </svg>
            )}
          </button>
        ))}
      </div>

      {error && (
        <p className="status error" role="alert">
          {error}
        </p>
      )}

      <p className="note">
        Passwords are hashed with bcrypt and you stay signed in with an httpOnly cookie. A patient
        can't open staff pages: the server answers 403.
      </p>
    </main>
  )
}
