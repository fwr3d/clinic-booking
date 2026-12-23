export type Provider = {
  id: number
  name: string
  specialty: string
  bio: string | null
  visit_length: number
}

// The clinic's date and time, no matter where the visitor is.
export function atClinic(time: string | Date = new Date()) {
  return new Date(new Date(time).toLocaleString('en-US', { timeZone: 'America/Indiana/Indianapolis' }))
}

export function addDays(day: Date, n: number) {
  return new Date(day.getFullYear(), day.getMonth(), day.getDate() + n)
}

// Six days starting today, or some weeks later. The clinic is closed on Sundays.
export function openDays(week: number) {
  return [0, 1, 2, 3, 4, 5, 6]
    .map((n) => addDays(atClinic(), week * 7 + n))
    .filter((day) => day.getDay() !== 0)
}

// "2026-12-28" (toISOString would switch to UTC).
export function toDateText(day: Date) {
  const month = String(day.getMonth() + 1).padStart(2, '0')
  return `${day.getFullYear()}-${month}-${String(day.getDate()).padStart(2, '0')}`
}

// "14:30" becomes "2:30 PM".
export function toClock(time: string) {
  const [h, m] = time.split(':')
  const hour = Number(h)
  return `${hour % 12 || 12}:${m} ${hour < 12 ? 'AM' : 'PM'}`
}

export function toDayText(day: Date) {
  return day.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

export async function getSlots(providerId: number, day: Date): Promise<string[]> {
  const res = await fetch(`/api/providers/${providerId}/slots?date=${toDateText(day)}`)
  if (!res.ok) throw new Error('Could not load open times')
  return res.json()
}
