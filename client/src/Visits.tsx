import { useEffect, useState } from 'react'
import Logo from './Logo.tsx'
import VisitList, { type Visit } from './VisitList.tsx'

export default function Visits({ onSignedOut }: { onSignedOut: () => void }) {
  const [visits, setVisits] = useState<Visit[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Load the visits when the page opens.
  useEffect(() => {
    async function load() {
      const res = await fetch('/api/bookings/mine')
      if (res.status === 401) return onSignedOut()
      if (!res.ok) throw new Error()
      const data = await res.json()
      setVisits(data)
    }
    load()
      .catch(() => setError('Could not load your visits. Please refresh the page.'))
      .finally(() => setLoading(false))
  }, [onSignedOut])

  async function cancel(id: number) {
    setError('')
    const res = await fetch(`/api/bookings/${id}/cancel`, { method: 'PATCH' }).catch(() => null)
    if (res?.status === 401) return onSignedOut()
    if (res?.ok) {
      setVisits(visits.map((v) => (v.id === id ? { ...v, status: 'cancelled' } : v)))
    } else if (res?.status === 409) {
      // Someone changed it first, for example staff checked the patient in.
      setError('That visit can no longer be cancelled. Refresh the page to see why.')
    } else {
      setError('Could not cancel that visit. Please try again.')
    }
  }

  if (loading) {
    return (
      <main className="main visits">
        <p className="status loading">
          <Logo size={24} motion="breathe" />
          Loading your visits…
        </p>
      </main>
    )
  }

  return <VisitList visits={visits} error={error} onCancel={cancel} />
}
