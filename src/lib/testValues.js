const text = (value) => (value == null ? '' : String(value))
const number = (value) => (value.trim() === '' ? null : Number(value))

/** The values of a test as form rows; one empty row for a new test. */
export const toRows = (parameters) =>
  parameters?.length
    ? parameters.map((p) => ({ name: p.name, unit: text(p.unit), low: text(p.low), high: text(p.high) }))
    : [{ name: '', unit: '', low: '', high: '' }]

/** Form rows as the lab needs them, or the first mistake in plain words. */
export function fromRows(rows) {
  const parameters = rows.map((r) => ({ name: r.name.trim(), unit: r.unit.trim(), low: number(r.low), high: number(r.high) }))
  const names = parameters.map((p) => p.name.toLowerCase())
  const twice = parameters.find((p, i) => names.indexOf(p.name.toLowerCase()) !== i)
  const wrong = parameters.find((p) => p.low != null && p.high != null && p.low > p.high)
  if (names.includes('')) return { error: 'Please write a name for every value.' }
  if (twice) return { error: `“${twice.name}” is written twice.` }
  if (wrong) return { error: `The lowest number of “${wrong.name}” is above its highest.` }
  return { parameters, error: null }
}
