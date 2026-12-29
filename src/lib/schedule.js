import { today } from './format'

// The backend refuses bookings further ahead than this.
export const BOOKING_DAYS = 30
export const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

/** The coming dates (YYYY-MM-DD) on which the doctor sits. Weekday 0 is Monday, as in the backend. */
export function sittingDates(schedules, from = today()) {
  const days = new Set(schedules.map((s) => s.weekday))
  const first = new Date(`${from}T00:00:00Z`)
  return Array.from({ length: BOOKING_DAYS + 1 }, (_, i) => new Date(first.getTime() + i * 86400000))
    .filter((date) => days.has((date.getUTCDay() + 6) % 7))
    .map((date) => date.toISOString().slice(0, 10))
}
