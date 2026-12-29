import { useState } from 'react'
import { today } from '../lib/format'
import { RARELY_CHANGES, useApi } from '../lib/useApi'
import { Button, Field, Select } from './ui'

/** This month until today, all branches. */
export const thisMonth = () => ({ from: `${today().slice(0, 8)}01`, to: today(), branch: '' })

/** Which days and which branch a report is about. */
export default function Period({ value, onChange, chooseBranch = true }) {
  const [draft, setDraft] = useState(value)
  const branches = useApi('/branches/', { all: true, maxAge: RARELY_CHANGES })
  const set = (name) => (event) => setDraft((d) => ({ ...d, [name]: event.target.value }))
  return (
    <form
      className="mb-6 grid items-end gap-3 sm:grid-cols-[1fr_1fr_1fr_auto] print:hidden"
      onSubmit={(event) => {
        event.preventDefault()
        onChange(draft)
      }}
    >
      <Field label="From" type="date" required max={draft.to} value={draft.from} onChange={set('from')} />
      <Field label="To" type="date" required min={draft.from} max={today()} value={draft.to} onChange={set('to')} />
      {chooseBranch && (
        <Select
          label="Branch"
          value={draft.branch}
          onChange={set('branch')}
          options={[['', 'All branches'], ...(branches.data || []).map((b) => [String(b.id), b.name])]}
        />
      )}
      <Button type="submit">Show</Button>
    </form>
  )
}
