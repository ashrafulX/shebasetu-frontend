import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import PagedList from '../components/PagedList'
import { Button, Facts, Field, Select } from '../components/ui'
import { formatDateTime } from '../lib/format'

export const LAB_STATUS = {
  ORDERED: 'Waiting for sample',
  COLLECTED: 'Sample taken',
  IN_PROGRESS: 'Being tested',
  IN_REVIEW: 'Waiting for approval',
  READY: 'Report ready',
  DELIVERED: 'Given to patient',
  CANCELLED: 'Cancelled',
}

export const LateBadge = ({ item }) =>
  item.is_overdue && <span className="rounded-md bg-red-50 px-2 py-1 text-sm font-medium text-red-800">Late</span>

const shownFirst = (user, params) => params.get('show') ?? (user.role === 'PATHOLOGIST' ? 'IN_REVIEW' : 'ORDERED')

export function labQuery(user, params) {
  const show = shownFirst(user, params)
  const query = new URLSearchParams({ search: params.get('search') || '' })
  if (show === 'LATE') query.set('overdue', 'true')
  else if (show !== 'ALL') query.set('status', show)
  return `${query}`
}

/** Lab work of this branch. It opens on what this person has to do first. */
export default function Lab() {
  const { user } = useAuth()
  const [params, setParams] = useSearchParams()
  const show = shownFirst(user, params)
  const search = params.get('search') || ''
  const [text, setText] = useState(search)
  const change = (next) => setParams({ show, search, ...next }, { replace: true })

  const query = labQuery(user, params)

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold tracking-tight">Lab work</h1>
      <form
        className="mb-5 grid items-end gap-3 sm:grid-cols-[1fr_2fr_auto]"
        onSubmit={(event) => {
          event.preventDefault()
          change({ search: text.trim() })
        }}
      >
        <Select
          label="Show"
          value={show}
          onChange={(e) => change({ show: e.target.value })}
          options={[...Object.entries(LAB_STATUS), ['LATE', 'Late tests'], ['ALL', 'All']]}
        />
        <Field label="Patient, test or sample code" type="search" value={text} onChange={(e) => setText(e.target.value)} />
        <Button type="submit">Search</Button>
      </form>
      <PagedList key={query} path={`/test-items/?${query}`} empty="Nothing here now.">
        {(item) => (
          <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white shadow-xs p-4">
            <div className="space-y-1">
              <h2 className="flex flex-wrap items-center gap-2 text-lg font-semibold">
                {item.test_name} <LateBadge item={item} />
              </h2>
              <Facts
                items={[
                  ['Patient', item.patient_name],
                  ['Patient number', item.patient_mrn],
                  ['Sample code', item.status !== 'ORDERED' && item.sample_code],
                  ['Finish by', ['COLLECTED', 'IN_PROGRESS', 'IN_REVIEW'].includes(item.status) && item.due_at && formatDateTime(item.due_at)],
                  ['Status', ['LATE', 'ALL'].includes(show) && LAB_STATUS[item.status]],
                  ['Tested by', item.assigned_to_name],
                ]}
              />
            </div>
            <Link to={`/lab/${item.id}`} className="py-1 font-medium text-teal-700 underline">
              Open<span className="sr-only"> {item.test_name} of {item.patient_name}</span>
            </Link>
          </li>
        )}
      </PagedList>
    </>
  )
}
