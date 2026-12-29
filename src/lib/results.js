/** The normal range of one lab value in words. */
export function normalRange({ low, high }) {
  if (low != null && high != null) return `${low} – ${high}`
  if (low != null) return `${low} or more`
  if (high != null) return `${high} or less`
  return '—'
}

/** LOW, HIGH or null while typing. The server decides the final mark. */
export function outside({ low, high }, value) {
  const number = Number(value)
  if (!String(value).trim() || Number.isNaN(number)) return null
  if (low != null && number < low) return 'LOW'
  if (high != null && number > high) return 'HIGH'
  return null
}
