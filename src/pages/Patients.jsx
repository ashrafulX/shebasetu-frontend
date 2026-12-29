import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { isDesk } from '../auth/roles'
import PagedList from '../components/PagedList'
import { Button, Facts, Field, LinkButton } from '../components/ui'
import { age } from '../lib/format'

export function PatientRow({ patient }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white shadow-xs p-4">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold">{patient.full_name}</h2>
        <Facts items={[['Phone', patient.phone], ['Age', age(patient.date_of_birth)], ['Patient number', patient.mrn]]} />
      </div>
      <Link to={`/patients/${patient.id}`} className="py-1 font-medium text-teal-700 underline">
        Open<span className="sr-only"> {patient.full_name}</span>
      </Link>
    </li>
  )
}

export default function Patients() {
  const { user } = useAuth()
  const [text, setText] = useState('')
  const [search, setSearch] = useState('')
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight">{isDesk(user) ? 'Patients' : 'My patients'}</h1>
        {isDesk(user) && <LinkButton to="/patients/new">Register new patient</LinkButton>}
      </div>
      <form
        className="mb-5 grid items-end gap-3 sm:grid-cols-[1fr_auto]"
        onSubmit={(event) => {
          event.preventDefault()
          setSearch(text.trim())
        }}
      >
        <Field label="Name or mobile number" type="search" value={text} onChange={(e) => setText(e.target.value)} />
        <Button type="submit">Search</Button>
      </form>
      <PagedList key={search} path={`/patients/?${new URLSearchParams({ search })}`} empty={search ? 'No patient found.' : 'No patients yet.'}>
        {(patient) => <PatientRow key={patient.id} patient={patient} />}
      </PagedList>
    </>
  )
}
