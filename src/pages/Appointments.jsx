import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { isDesk } from '../auth/roles'
import AppointmentCard, { STATUS } from '../components/AppointmentCard'
import PagedList from '../components/PagedList'
import { Button, Field, LinkButton, Select } from '../components/ui'

export default function Appointments() {
  const { user } = useAuth()
  return isDesk(user) ? <DeskAppointments /> : <MyAppointments />
}

function MyAppointments() {
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight">My appointments</h1>
        <LinkButton to="/doctors">Book a doctor</LinkButton>
      </div>
      <PagedList path="/appointments/" empty="You have no appointments yet.">
        {(item) => <AppointmentCard key={item.id} item={item} to={`/appointments/${item.id}`} />}
      </PagedList>
    </>
  )
}

function DeskAppointments() {
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState(params.get('search') || '')
  const change = (name, value) => {
    const next = new URLSearchParams(params)
    if (value) next.set(name, value)
    else next.delete(name)
    setParams(next, { replace: true })
  }
  const query = params.toString()
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold tracking-tight">Appointments</h1>
      <form
        className="mb-5 grid items-end gap-3 sm:grid-cols-[2fr_1fr_1fr_auto]"
        onSubmit={(event) => {
          event.preventDefault()
          change('search', search.trim())
        }}
      >
        <Field label="Patient name or mobile" type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
        <Field label="Date" type="date" value={params.get('date') || ''} onChange={(e) => change('date', e.target.value)} />
        <Select
          label="Status"
          value={params.get('status') || ''}
          onChange={(e) => change('status', e.target.value)}
          options={[['', 'All'], ...Object.entries(STATUS).map(([value, [label]]) => [value, value === 'NEEDS_RESCHEDULE' ? 'Needs a new time' : label])]}
        />
        <Button type="submit">Search</Button>
      </form>
      <PagedList key={query} path={`/appointments/?${query}`} empty="No appointment found.">
        {(item) => <AppointmentCard key={item.id} item={item} showPatient to={`/appointments/${item.id}`} />}
      </PagedList>
    </>
  )
}
