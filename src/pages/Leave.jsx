import { useState } from 'react'
import PagedList from '../components/PagedList'
import { Button, Card, Field, Message } from '../components/ui'
import { api } from '../lib/api'
import { formatDate, formatTime, today } from '../lib/format'
import { useAction } from '../lib/useAction'
import { useForm } from '../lib/useForm'

const told = (n) => (n ? `${n} ${n === 1 ? 'patient was' : 'patients were'} told to choose a new time.` : 'No booked patient was affected.')
const EMPTY = { start_date: '', end_date: '', start_time: '', end_time: '', reason: '' }

export default function Leave() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold tracking-tight">My leave</h1>
      <LeaveManager />
    </>
  )
}

/** Leave of the signed-in doctor, or of the given `doctor` when an admin does it for them. */
export function LeaveManager({ doctor }) {
  const [turn, setTurn] = useState(0)
  const [done, setDone] = useState(null)
  const finish = (text) => {
    setDone(text)
    setTurn((n) => n + 1)
  }
  return (
    <div className="space-y-6">
      <Message kind="success">{done}</Message>
      <Emergency doctor={doctor} onDone={finish} />
      <Planned key={turn} doctor={doctor} onDone={finish} />
      <section>
        <h2 className="mb-3 text-lg font-semibold">Leave list</h2>
        <PagedList key={turn} path={doctor ? `/leaves/?doctor=${doctor.id}` : '/leaves/'} empty="No leave yet.">
          {(leave) => <LeaveRow key={leave.id} leave={leave} onDone={finish} />}
        </PagedList>
      </section>
    </div>
  )
}

function Planned({ doctor, onDone }) {
  const form = useForm(EMPTY, async (v) => {
    const { affected_appointments } = await api('/leaves/', {
      method: 'POST',
      body: { ...v, doctor: doctor?.id, end_date: v.end_date || v.start_date, start_time: v.start_time || null, end_time: v.end_time || null },
    })
    onDone(`Leave is saved. ${told(affected_appointments)}`)
  })
  const first = form.field('start_date')
  return (
    <Card title="Plan a leave">
      <form onSubmit={form.onSubmit} className="space-y-4">
        <Message>{form.message}</Message>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="First day" type="date" required min={today()} {...first} />
          <Field label="Last day" type="date" optional min={first.value || today()} hint="Leave empty for one day." {...form.field('end_date')} />
          <Field label="From" type="time" optional hint="Leave both times empty for the whole day." {...form.field('start_time')} />
          <Field label="To" type="time" optional {...form.field('end_time')} />
        </div>
        <Field label="Reason" required maxLength={250} hint="Booked patients will see this." {...form.field('reason')} />
        <Button type="submit" busy={form.busy}>
          Save leave
        </Button>
      </form>
    </Card>
  )
}

function Emergency({ doctor, onDone }) {
  const [open, setOpen] = useState(false)
  const form = useForm({ reason: '' }, async (values) => {
    const { affected_appointments } = await api('/leaves/emergency/', { method: 'POST', body: { ...values, doctor: doctor?.id } })
    setOpen(false)
    onDone(`Emergency leave has started. ${told(affected_appointments)}`)
  })
  return (
    <Card title={doctor ? 'Emergency: the doctor must leave now' : 'Emergency: I must leave now'}>
      {open ? (
        <form onSubmit={form.onSubmit} className="space-y-4">
          <p>All patients still waiting or booked today will be told to choose a new time.</p>
          <Message>{form.message}</Message>
          <Field label="Reason" required maxLength={250} hint="Booked patients will see this." {...form.field('reason')} />
          <div className="flex flex-wrap gap-3">
            <Button type="submit" kind="danger" busy={form.busy}>
              Yes, start emergency leave
            </Button>
            <Button kind="plain" disabled={form.busy} onClick={() => setOpen(false)}>
              No, go back
            </Button>
          </div>
        </form>
      ) : (
        <Button kind="plain" onClick={() => setOpen(true)}>
          Start emergency leave
        </Button>
      )}
    </Card>
  )
}

function LeaveRow({ leave, onDone }) {
  const action = useAction()
  const over = leave.end_date < today()
  return (
    <li className="space-y-2 rounded-xl border border-gray-200 bg-white shadow-xs p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold">
            {formatDate(leave.start_date)}
            {leave.end_date !== leave.start_date && ` to ${formatDate(leave.end_date)}`}
          </h3>
          <p className="text-gray-600">
            {leave.is_emergency ? 'Emergency' : leave.start_time ? `${formatTime(leave.start_time)} – ${formatTime(leave.end_time)}` : 'Whole day'} · {leave.reason}
          </p>
        </div>
        {!leave.is_active ? (
          <span className="text-gray-600">Cancelled</span>
        ) : over ? (
          <span className="text-gray-600">Finished</span>
        ) : (
          <Button
            kind="plain"
            busy={action.busy}
            onClick={() =>
              action.run(async () => {
                await api(`/leaves/${leave.id}/cancel/`, { method: 'POST' })
                onDone('Leave is cancelled. Patients who lost their time were told that the doctor is available again.')
              })
            }
          >
            Cancel leave
          </Button>
        )}
      </div>
      <Message>{action.error}</Message>
    </li>
  )
}
