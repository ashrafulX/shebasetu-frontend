import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import DoctorCard from '../components/DoctorCard'
import PagedList from '../components/PagedList'
import { Button, Field, Select } from '../components/ui'
import { RARELY_CHANGES, useApi } from '../lib/useApi'

export default function Doctors() {
  const [params, setParams] = useSearchParams()
  const search = params.get('search') || ''
  const branch = params.get('branch') || ''
  const branches = useApi('/branches/', { maxAge: RARELY_CHANGES })
  const [text, setText] = useState(search)
  const change = (next) =>
    setParams(Object.fromEntries(Object.entries({ search, branch, ...next }).filter(([, value]) => value)), { replace: true })
  const query = new URLSearchParams({ is_active: 'true', ...(search && { search }), ...(branch && { branch }) }).toString()

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold tracking-tight">Find a doctor</h1>
      <form
        className="mb-6 grid items-end gap-3 sm:grid-cols-[2fr_1fr_auto]"
        onSubmit={(event) => {
          event.preventDefault()
          change({ search: text.trim() })
        }}
      >
        <Field label="Doctor's name or type" type="search" placeholder="For example: Rahman or Cardiology" value={text} onChange={(e) => setText(e.target.value)} />
        <Select
          label="Branch"
          value={branch}
          onChange={(e) => change({ branch: e.target.value })}
          options={[['', 'All branches'], ...(branches.data?.results || []).map((b) => [String(b.id), b.name])]}
        />
        <Button type="submit">Search</Button>
      </form>
      <PagedList key={query} path={`/doctors/?${query}`} empty="No doctor found. Try another name or branch." className="grid gap-3 md:grid-cols-2">
        {(doctor) => <DoctorCard key={doctor.id} doctor={doctor} />}
      </PagedList>
    </>
  )
}
