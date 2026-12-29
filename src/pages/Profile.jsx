import { useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { PatientDetails, WithPatient } from '../components/PatientRecord'
import { Button, Card, Field, Message } from '../components/ui'
import { api } from '../lib/api'
import { useForm } from '../lib/useForm'

function Details() {
  const { user, setUser } = useAuth()
  const [saved, setSaved] = useState(false)
  const initial = Object.fromEntries(['first_name', 'last_name', 'phone_number', 'address'].map((k) => [k, user[k] || '']))
  const form = useForm(initial, async (values) => {
    setSaved(false)
    setUser(await api('/auth/users/me/', { method: 'PATCH', body: values }))
    setSaved(true)
  })
  return (
    <Card title="My details">
      <form onSubmit={form.onSubmit} className="max-w-md space-y-4">
        <Message>{form.message}</Message>
        {saved && <Message kind="success">Your details are saved.</Message>}
        <Field label="First name" required maxLength={150} autoComplete="given-name" {...form.field('first_name')} />
        <Field label="Last name" optional maxLength={150} autoComplete="family-name" {...form.field('last_name')} />
        <Field label="Mobile number" type="tel" optional maxLength={15} autoComplete="tel" {...form.field('phone_number')} />
        <Field label="Address" optional autoComplete="street-address" {...form.field('address')} />
        <Field label="Email" value={user.email} disabled readOnly hint="Your email cannot be changed here." />
        <Button type="submit" busy={form.busy}>
          Save
        </Button>
      </form>
    </Card>
  )
}

function Password() {
  const { user, login } = useAuth()
  const [saved, setSaved] = useState(false)
  const form = useForm({ current_password: '', new_password: '' }, async (values) => {
    setSaved(false)
    await api('/auth/users/set_password/', { method: 'POST', body: values })
    // The server ended every session of this account, so start a new one here.
    await login(user.email, values.new_password)
    form.setValues({ current_password: '', new_password: '' })
    setSaved(true)
  })
  return (
    <Card title="Change password">
      <form onSubmit={form.onSubmit} className="max-w-md space-y-4">
        <Message>{form.message}</Message>
        {saved && <Message kind="success">Password changed. Other devices were signed out.</Message>}
        <Field label="Current password" type="password" required autoComplete="current-password" {...form.field('current_password')} />
        <Field label="New password" type="password" required minLength={8} autoComplete="new-password" hint="At least 8 characters. Do not use only numbers." {...form.field('new_password')} />
        <Button type="submit" busy={form.busy}>
          Change password
        </Button>
      </form>
    </Card>
  )
}

// Patients keep one set of details: the patient record the hospital uses.
function PatientSection() {
  const [fresh, setFresh] = useState(null)
  return <WithPatient>{(patient) => <PatientDetails patient={fresh || patient} onSaved={setFresh} />}</WithPatient>
}

export default function Profile() {
  const { user } = useAuth()
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold tracking-tight">My account</h1>
      {user.role === 'PATIENT' ? <PatientSection /> : <Details />}
      <Password />
    </div>
  )
}
