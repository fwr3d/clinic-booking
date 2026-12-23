import { useCallback, useEffect, useState } from 'react'
import Doctors from './Doctors.tsx'
import Logo from './Logo.tsx'
import Schedule from './Schedule.tsx'
import SignIn, { type Role } from './SignIn.tsx'
import Visits from './Visits.tsx'

// The page lives in the address after the #, so refresh and the Back button work.
function useHash() {
  const [hash, setHash] = useState(window.location.hash)
  useEffect(() => {
    const update = () => {
      setHash(window.location.hash)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  return hash
}

export default function App() {
  const hash = useHash()
  // #/doctors/3 shows one doctor. #/doctors/3?move=12 moves visit 12 to a new time.
  const doctor = hash.match(/^#\/doctors\/(\d+)(?:\?move=(\d+))?$/)
  const onVisits = hash === '#/visits' || Boolean(doctor?.[2])
  const [role, setRole] = useState<Role | null>(null)
  const [checking, setChecking] = useState(true)
  const [stuck, setStuck] = useState(false) // signing out failed

  // On page load, ask the server who is signed in. The cookie answers for us.
  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((me) => setRole(me?.role ?? null))
      .catch(() => setRole(null))
      .finally(() => setChecking(false))
  }, [])

  // The browser tab says which page you're on.
  const title = !role
    ? 'Sign in'
    : role === 'staff'
      ? "Today's schedule"
      : hash === '#/visits'
        ? 'My visits'
        : doctor
          ? 'Pick a time'
          : 'Book a visit'
  useEffect(() => {
    document.title = title
  }, [title])

  const onSignedOut = useCallback(() => setRole(null), [])

  async function signOut() {
    const res = await fetch('/api/auth/logout', { method: 'POST' }).catch(() => null)
    setStuck(!res?.ok)
    if (!res?.ok) return
    setRole(null)
    window.location.hash = '#/'
  }

  return (
    <div className="page">
      <header className="header">
        <a href="/" className="brand logo-hover">
          <Logo size={30} motion="arrive" />
          Clinic Booking
        </a>
        {role === 'patient' && (
          <nav className="nav" aria-label="Main">
            <a href="#/" aria-current={onVisits ? undefined : 'page'}>
              Find a doctor
            </a>
            <a href="#/visits" aria-current={onVisits ? 'page' : undefined}>
              My visits
            </a>
          </nav>
        )}
        {role && (
          <div className="who">
            <span>{role === 'staff' ? 'Demo Staff' : 'Demo Patient'}</span>
            <button type="button" className="signout" onClick={signOut}>
              Sign out
            </button>
          </div>
        )}
      </header>

      {stuck && (
        <div className="wrap">
          <p className="status error" role="alert">
            Could not sign you out. You are still signed in, so please try again.
          </p>
        </div>
      )}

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
        <Schedule onSignedOut={onSignedOut} />
      ) : hash === '#/visits' ? (
        <Visits onSignedOut={onSignedOut} />
      ) : (
        <Doctors
          key={hash}
          onlyId={doctor ? Number(doctor[1]) : undefined}
          moveId={doctor?.[2] ? Number(doctor[2]) : undefined}
          onSignedOut={onSignedOut}
        />
      )}
    </div>
  )
}
