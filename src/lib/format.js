const ZONE = 'Asia/Dhaka'

/** Today at the hospital as YYYY-MM-DD, whatever the device's time zone. */
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: ZONE }).format(new Date())

export const formatDate = (date) =>
  new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(`${date}T00:00:00Z`))

/** Short form for a list of near days: Tue, 5 Jan */
export const formatDay = (date) =>
  new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })
    .format(new Date(`${date}T00:00:00Z`))

/** Age in years, or in months for a baby. */
export function age(birth, on = today()) {
  const [y, m, d] = birth.split('-').map(Number)
  const [ny, nm, nd] = on.split('-').map(Number)
  const months = (ny - y) * 12 + (nm - m) - (nd < d ? 1 : 0)
  return months < 24 ? `${months} ${months === 1 ? 'month' : 'months'}` : `${Math.floor(months / 12)} years`
}

export function formatTime(time) {
  const [hour, minute] = time.split(':').map(Number)
  return `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`
}

/** Minutes from now until a time of today at the hospital. Less than 0 when it has passed. */
export function minutesUntil(time, now = new Date()) {
  const clock = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: ZONE }).format(now)
  const count = (text) => Number(text.slice(0, 2)) * 60 + Number(text.slice(3, 5))
  return count(time) - count(clock)
}

export const formatDateTime = (value) =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: ZONE })
    .format(new Date(value))

export function formatMoney(value) {
  const amount = Number(value || 0)
  return `${amount < 0 ? '−' : ''}৳${Math.abs(amount).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
}
