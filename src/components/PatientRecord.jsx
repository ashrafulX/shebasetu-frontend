import { useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { api } from '../lib/api'
import { formatDate, today } from '../lib/format'
import { useApi } from '../lib/useApi'
import { useForm } from '../lib/useForm'
import PatientForm, { GENDERS } from './PatientForm'
import { Button, Card, Facts, Field, Loaded, Message } from './ui'

/** Loads this person's patient record. Without one, asks for the details first, because booking needs them. */
export function WithPatient({ children }) {
  const request = useApi('/patients/')
  return (
    <Loaded request={request}>
      {({ results: [patient] }) =>
        patient ? children(patient, request.reload) : <NewPatient onDone={request.reload} />
      }
    </Loaded>
  )
}

function NewPatient({ onDone }) {
  const { user } = useAuth()
  const [visited, setVisited] = useState(false)
  return (
    <Card title="First, tell us about the patient">
      <fieldset className="mb-5">
        <legend className="mb-2 font-medium">Have you visited this hospital before?</legend>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          {[
            [false, 'No, I am new'],
            [true, 'Yes, and the front desk gave me a code'],
          ].map(([value, label]) => (
            <label key={label} className="flex items-center gap-2">
              <input type="radio" name="visited" className="size-5 accent-teal-700" checked={visited === value} onChange={() => setVisited(value)} />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      {visited ? (
        <ClaimForm onDone={onDone} />
      ) : (
        <PatientForm
          initial={{ full_name: `${user.first_name} ${user.last_name}`.trim(), phone: user.phone_number, address: user.address }}
          submit={async (values, button) => {
            await api('/patients/', { method: 'POST', body: { ...values, confirm_new: button === 'new' } })
            onDone()
          }}
          duplicateHelp="You may already have a record here. Ask the front desk for a code, then choose “Yes” above."
          note="Please check the name, date of birth and gender. Later only the front desk can change them."
        />
      )}
    </Card>
  )
}

function ClaimForm({ onDone }) {
  const form = useForm({ claim_code: '', date_of_birth: '' }, async (values) => {
    await api('/patients/claim/', { method: 'POST', body: values })
    onDone()
  })
  return (
    <form onSubmit={form.onSubmit} className="max-w-md space-y-4">
      <p className="text-gray-600">This connects your old visits and reports to this account.</p>
      <Message>{form.message}</Message>
      <Field label="Code from the front desk" required maxLength={32} autoComplete="off" placeholder="12-ABCD2345" {...form.field('claim_code')} />
      <Field label="Date of birth" type="date" required max={today()} {...form.field('date_of_birth')} />
      <Button type="submit" busy={form.busy}>
        Connect my record
      </Button>
    </form>
  )
}

export const patientFacts = (patient) => [
  ['Patient number', patient.mrn],
  ['Name', patient.full_name],
  ['Date of birth', formatDate(patient.date_of_birth)],
  ['Gender', GENDERS[patient.gender]],
]

export function PatientDetails({ patient, onSaved }) {
  const [saved, setSaved] = useState(false)
  return (
    <Card title="Patient details">
      <Facts items={patientFacts(patient)} />
      <p className="mt-2 mb-5 text-sm text-gray-600">If any of these is wrong, please ask the front desk to correct it.</p>
      <div className="mb-4 max-w-md empty:hidden">{saved && <Message kind="success">Your details are saved.</Message>}</div>
      <PatientForm
        identity={false}
        initial={patient}
        submit={async (values) => {
          setSaved(false)
          onSaved(await api(`/patients/${patient.id}/`, { method: 'PATCH', body: { ...values, version: patient.version } }))
          setSaved(true)
        }}
      />
    </Card>
  )
}
