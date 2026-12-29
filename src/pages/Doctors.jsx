import { useState } from 'react'
import PagedList from '../components/PagedList'
import { Button, Facts, Field, LinkButton, Select } from '../components/ui'
import { formatMoney, formatTime } from '../lib/format'
import { useApi } from '../lib/useApi'

const sittingTimes = (doctor) =>
  doctor.schedules.map((s) => `${s.weekday_name} ${formatTime(s.start_time)} – ${formatTime(s.end_time)}`)

export default function Doctors() {
  const branches = useApi('/branches/')
  const [text, setText] = useState('')
  const [branch, setBranch] = useState('')
  const [search, setSearch] = useState('')
  const query = new URLSearchParams({ is_active: 'true', ...(search && { search }), ...(branch && { branch }) }).toString()

  return (
    <>
      <h1 className="mb-4 text-2xl font-semibold">Find a doctor</h1>
      <form
        className="mb-5 grid items-end gap-3 sm:grid-cols-[2fr_1fr_auto]"
        onSubmit={(event) => {
          event.preventDefault()
          setSearch(text.trim())
        }}
      >
        <Field label="Doctor's name or type" type="search" placeholder="For example: Rahman or Cardiology" value={text} onChange={(e) => setText(e.target.value)} />
        <Select
          label="Branch"
          value={branch}
          onChange={(e) => setBranch(e.target.value)}
          options={[['', 'All branches'], ...(branches.data?.results || []).map((b) => [String(b.id), b.name])]}
        />
        <Button type="submit">Search</Button>
      </form>
      <PagedList key={query} path={`/doctors/?${query}`} empty="No doctor found. Try another name or branch.">
        {(doctor) => (
          <li key={doctor.id} className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-gray-200 bg-white p-4">
            <div className="min-w-0 space-y-2">
              <div>
                <h2 className="text-lg font-semibold">{doctor.name}</h2>
                <p className="text-gray-600">
                  {doctor.specialty}
                  {doctor.qualification && ` · ${doctor.qualification}`}
                </p>
              </div>
              <Facts
                items={[
                  ['Branch', doctor.branch_name || doctor.clinic_name],
                  ['Fee', formatMoney(doctor.consultation_fee)],
                  ['Sits on', doctor.schedules.length ? sittingTimes(doctor).map((line) => <span key={line} className="block">{line}</span>) : null],
                ]}
              />
            </div>
            {doctor.schedules.length > 0 ? (
              <LinkButton to={`/doctors/${doctor.id}`} aria-label={`Book ${doctor.name}`}>
                Book
              </LinkButton>
            ) : (
              <p className="text-gray-600">No chamber days now</p>
            )}
          </li>
        )}
      </PagedList>
    </>
  )
}
