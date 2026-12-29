import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PatientForm from '../components/PatientForm'
import { BackLink, Button, Card, Field, Message } from '../components/ui'
import { api } from '../lib/api'
import { useForm } from '../lib/useForm'
import { PatientRow } from './Patients'

/** Looks for the phone number first, so one person does not get two records. */
export default function NewPatient() {
  const navigate = useNavigate()
  const [found, setFound] = useState(null)
  const [fresh, setFresh] = useState(false)
  const check = useForm({ phone: '' }, async ({ phone }) => {
    const matches = await api(`/patients/duplicates/?${new URLSearchParams({ phone })}`)
    setFound({ phone, matches })
    setFresh(matches.length === 0)
  })

  return (
    <>
      <BackLink to="/patients">All patients</BackLink>
      <h1 className="mb-4 text-2xl font-bold tracking-tight">Register new patient</h1>
      {!found && (
        <Card title="1. Check the mobile number">
          <form onSubmit={check.onSubmit} className="max-w-md space-y-4">
            <Message>{check.message}</Message>
            <Field label="Mobile number" type="tel" required minLength={10} maxLength={16} placeholder="01XXXXXXXXX" {...check.field('phone')} />
            <Button type="submit" busy={check.busy}>
              Next
            </Button>
          </form>
        </Card>
      )}
      {found && !fresh && (
        <div className="space-y-4">
          <p>This number is already used by the patient{found.matches.length > 1 && 's'} below. Is it one of them?</p>
          <ul className="space-y-3">{found.matches.map((p) => <PatientRow key={p.id} patient={p} />)}</ul>
          <div className="flex flex-wrap gap-3">
            <Button kind="plain" onClick={() => setFresh(true)}>
              No, this is another person
            </Button>
            <Button kind="plain" onClick={() => setFound(null)}>
              Change number
            </Button>
          </div>
        </div>
      )}
      {fresh && (
        <Card title="2. Patient details">
          <PatientForm
            initial={{ phone: found.phone }}
            submit={async (values) => {
              const patient = await api('/patients/', { method: 'POST', body: values })
              navigate(`/patients/${patient.id}`, { replace: true, state: { created: true } })
            }}
            duplicateHelp="Please go back and search for this patient."
          />
        </Card>
      )}
    </>
  )
}
