import { useEffect, useState } from 'react'
import Logo from './Logo.tsx'
import Providers from './Providers.tsx'
import SignIn, { type Role } from './SignIn.tsx'

export default function App() {
  const [role, setRole] = useState<Role | null>(null)
  const [checking, setChecking] = useState(true)

  // On page load, ask the server who is signed in. The cookie answers for us.
  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((me) => setRole(me?.role ?? null))
      .catch(() => setRole(null))
      .finally(() => setChecking(false))
  }, [])

  async function signOut() {
    const res = await fetch('/api/auth/logout', { method: 'POST' }).catch(() => null)
    if (res?.ok) setRole(null)
  }

  return (
    <div className="page">
      <header className="header">
        <a href="/" className="logo logo-hover" aria-label="Home">
          <Logo size={28} motion="arrive" />
        </a>
        {role && (
          <div className="who">
            <span>{role === 'staff' ? 'Demo Staff' : 'Demo Patient'}</span>
            <button type="button" className="signout" onClick={signOut}>
              Sign out
            </button>
          </div>
        )}
      </header>

      {checking ? (
        <main className="main">
          <p className="status loading">
            <Logo size={24} motion="breathe" />
            Loading…
          </p>
        </main>
      ) : !role ? (
        <SignIn onSignIn={setRole} />
      ) : role === 'staff' ? (
        <main className="main">
          <h1>Today's schedule</h1>
          <p className="lead">You're signed in as staff. The schedule page is coming next.</p>
        </main>
      ) : (
        <Providers />
      )}
    </div>
  )
}
