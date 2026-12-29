import { useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { StatusBadge } from '../components/AppointmentCard'
import ConsultationNotes from '../components/ConsultationNotes'
import OrderTests from '../components/OrderTests'
import { BackLink, Button, Card, Facts, Field, Loaded, Message, TextArea } from '../components/ui'
import { api } from '../lib/api'
import { formatDateTime, formatTime, today } from '../lib/format'
import { useAction } from '../lib/useAction'
import { useApi } from '../lib/useApi'
import { useForm } from '../lib/useForm'
import { PastVisit, PatientCard, Reports } from './Patient'

/** The visit first, then the history of its patient. */
export const visitNeeds = (id) => ({ path: `/appointments/${id}/`, then: (a) => `/patients/${a.patient}/history/` })

/** One consultation: who the patient is, what happened before, and today's notes. */
export default function Visit() {
  const { id } = useParams()
  const back = useLocation().state?.queue
  const appointment = useApi(`/appointments/${id}/`)
  return (
    <>
      <BackLink to={back ? `/queue/${back}` : '/'}>{back ? 'Back to queue' : 'Home'}</BackLink>
      <Loaded request={appointment}>{(a) => <WithHistory appointment={a} onChange={appointment.reload} />}</Loaded>
    </>
  )
}

function WithHistory({ appointment, onChange }) {
  const history = useApi(`/patients/${appointment.patient}/history/`)
  const [note, setNote] = useState(null) // kept here because the form starts again after a change
  return (
    <Loaded request={history}>
      {({ patient, appointments, reports }) => {
        const saved = appointments.find((a) => a.id === appointment.id)?.consultation
        const past = appointments.filter((a) => a.id !== appointment.id && a.consultation)
        return (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-2xl font-bold tracking-tight">{patient.full_name}</h1>
              <StatusBadge status={appointment.status} />
            </div>
            <PatientCard patient={patient}>
              <div className="mt-3 border-t border-gray-200 pt-3">
                <Facts items={[['Serial', appointment.serial], ['Time', formatTime(appointment.start_time)], ['Problem told at booking', appointment.reason]]} />
              </div>
            </PatientCard>
            {['IN_CONSULTATION', 'COMPLETED'].includes(appointment.status) ? (
              <Notes key={saved?.version ?? 0} appointment={appointment} saved={saved} note={note} setNote={setNote} onSaved={() => { history.reload(); onChange() }} />
            ) : (
              <Message>This visit is not open now, so notes cannot be written.</Message>
            )}
            <TestsForVisit appointment={appointment} />
            <Reports reports={reports} />
            <section>
              <h2 className="mb-3 text-lg font-semibold">Earlier visits</h2>
              {past.length ? (
                <ul className="space-y-3">{past.map((v) => <PastVisit key={v.id} visit={v} />)}</ul>
              ) : (
                <p className="text-gray-600">No notes from earlier visits.</p>
              )}
            </section>
          </div>
        )
      }}
    </Loaded>
  )
}

function Notes({ appointment, saved, note, setNote, onSaved }) {
  const navigate = useNavigate()
  const queue = `/queue/${appointment.schedule}`
  const open = appointment.status === 'IN_CONSULTATION'
  const [stored, setStored] = useState(saved)
  const skip = useAction()

  // Keeps the version the server gave back, so a second save does not clash with the first.
  async function save(values) {
    setNote(null)
    const record = await api(`/appointments/${appointment.id}/consultation/`, {
      method: 'POST',
      body: { ...values, follow_up_date: values.follow_up_date || null, ...(stored && { version: stored.version }) },
    })
    setStored(record)
    return record
  }

  const form = useForm(
    {
      diagnosis: saved?.diagnosis || '',
      prescription: saved?.prescription || '',
      advice: saved?.advice || '',
      follow_up_date: saved?.follow_up_date || '',
    },
    async (values, button) => {
      await save(values)
      if (button === 'finish') {
        await api(`/appointments/${appointment.id}/complete/`, { method: 'POST' })
        navigate(queue, { replace: true })
      } else {
        setNote('Notes are saved.')
        if (!open) onSaved()
      }
    },
  )

  return (
    <Card title="Notes of this visit">
      <form onSubmit={form.onSubmit} className="space-y-4">
        <Message>{form.message}</Message>
        <TextArea label="Problem found (diagnosis)" required maxLength={2000} rows={2} {...form.field('diagnosis')} />
        <TextArea label="Medicines" optional maxLength={4000} rows={5} hint="One medicine on each line, with dose and time." {...form.field('prescription')} />
        <TextArea label="Advice" optional maxLength={2000} rows={3} {...form.field('advice')} />
        <div className="max-w-xs">
          <Field label="Come again on" optional type="date" min={today()} {...form.field('follow_up_date')} />
        </div>
        <Message kind="success">{note}</Message>
        <div className="flex flex-wrap gap-3">
          {open && (
            <Button type="submit" value="finish" busy={form.busy}>
              Save and finish visit
            </Button>
          )}
          <Button type="submit" value="save" kind={open ? 'plain' : 'primary'} disabled={form.busy}>
            {open ? 'Save only' : 'Save changes'}
          </Button>
        </div>
      </form>
      {open && !stored && (
        <div className="mt-5 space-y-2 border-t border-gray-200 pt-4">
          <p className="text-gray-600">Patient did not come in? They go to the end of the queue. After three missed calls they are marked as missed.</p>
          <Message>{skip.error}</Message>
          <Button
            kind="plain"
            busy={skip.busy}
            onClick={() =>
              skip.run(async () => {
                await api(`/appointments/${appointment.id}/skip/`, { method: 'POST' })
                navigate(queue, { replace: true })
              })
            }
          >
            Patient is not here
          </Button>
        </div>
      )}
      {saved?.version > 1 && <Earlier id={appointment.id} />}
    </Card>
  )
}

function Earlier({ id }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="mt-5 border-t border-gray-200 pt-4">
      <Button kind="plain" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? 'Hide old versions' : 'See old versions of these notes'}
      </Button>
      {open && <Versions id={id} />}
    </div>
  )
}

function Versions({ id }) {
  const request = useApi(`/appointments/${id}/consultation/revisions/`)
  return (
    <Loaded request={request}>
      {(versions) => (
        <ul className="mt-4 space-y-4">
          {versions.map((v) => (
            <li key={v.version} className="rounded-md bg-gray-50 p-3">
              <p className="mb-2 text-sm text-gray-600">
                Version {v.version} · {v.recorded_by_name} · {formatDateTime(v.recorded_at)}
              </p>
              <ConsultationNotes note={v} />
            </li>
          ))}
        </ul>
      )}
    </Loaded>
  )
}

function TestsForVisit({ appointment }) {
  const doctor = useApi(`/doctors/${appointment.doctor}/`)
  if (!doctor.data?.branch) return null
  return (
    <Card title="Tests">
      <OrderTests patientId={appointment.patient} branchId={doctor.data.branch} />
    </Card>
  )
}
