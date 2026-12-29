import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import PagedList from '../components/PagedList'
import { BackLink, Button, Card, Empty, Facts, Field, Loaded, Message, Select } from '../components/ui'
import { api } from '../lib/api'
import { formatMoney, formatTime } from '../lib/format'
import { WEEKDAYS } from '../lib/schedule'
import { useAction } from '../lib/useAction'
import { useApi } from '../lib/useApi'
import { useForm } from '../lib/useForm'
import { LeaveManager } from './Leave'

export default function ManageDoctors() {
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold tracking-tight">Doctor times</h1>
      <PagedList path="/doctors/" empty="No doctors yet.">
        {(doctor) => (
          <li key={doctor.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white shadow-xs p-4">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold">{doctor.name}</h2>
              <Facts
                items={[
                  ['Type', doctor.specialty],
                  ['Branch', doctor.branch_name],
                  ['Fee', formatMoney(doctor.consultation_fee)],
                  ['Chamber days', [...new Set(doctor.schedules.map((s) => s.weekday_name))].join(', ') || 'None'],
                ]}
              />
            </div>
            <Link to={`/manage/doctors/${doctor.id}`} className="py-1 font-medium text-teal-700 underline">
              Change times or leave<span className="sr-only"> of {doctor.name}</span>
            </Link>
          </li>
        )}
      </PagedList>
    </>
  )
}

export function ManageDoctor() {
  const { id } = useParams()
  const request = useApi(`/doctors/${id}/`)
  const [notice, setNotice] = useState(null)
  const [adding, setAdding] = useState(false)
  const done = (text) => {
    setNotice(text)
    setAdding(false)
    request.reload()
  }
  return (
    <>
      <BackLink to="/manage/doctors">All doctors</BackLink>
      <Loaded request={request}>
        {(doctor) => (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">{doctor.name}</h1>
              <p className="text-gray-600">
                {doctor.specialty}
                {doctor.branch_name && ` · ${doctor.branch_name}`}
              </p>
            </div>
            <Message kind="success">{notice}</Message>
            <section className="space-y-3">
              <h2 className="text-lg font-semibold">Chamber times of every week</h2>
              {doctor.schedules.length ? (
                <ul className="space-y-3">
                  {doctor.schedules.map((s) => (
                    <Session key={s.id} session={s} onDone={done} />
                  ))}
                </ul>
              ) : (
                <Empty>No chamber times. Patients cannot book this doctor.</Empty>
              )}
              {adding ? (
                <Card title="New chamber time">
                  <SessionForm doctor={doctor.id} onDone={done} close={() => setAdding(false)} />
                </Card>
              ) : (
                <Button onClick={() => setAdding(true)}>Add chamber time</Button>
              )}
            </section>
            <LeaveManager doctor={doctor} />
          </div>
        )}
      </Loaded>
    </>
  )
}

function Session({ session, onDone }) {
  const [mode, setMode] = useState(null)
  const action = useAction()
  const close = () => setMode(null)
  return (
    <li className="space-y-3 rounded-xl border border-gray-200 bg-white shadow-xs p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold">{session.weekday_name}</h3>
          <p className="text-gray-600">
            {formatTime(session.start_time)} – {formatTime(session.end_time)} · {session.slot_minutes} minutes for each patient
            {session.room && ` · Room ${session.room}`}
          </p>
        </div>
        {!mode && (
          <div className="flex gap-3">
            <Button kind="plain" onClick={() => setMode('edit')}>
              Change
            </Button>
            <Button kind="plain" onClick={() => setMode('stop')}>
              Stop
            </Button>
          </div>
        )}
      </div>
      {mode === 'edit' && <SessionForm session={session} onDone={(text) => { close(); onDone(text) }} close={close} />}
      {mode === 'stop' && (
        <div className="space-y-3">
          <p>Stop this chamber time? All patients booked in it will be told to choose a new time.</p>
          <Message>{action.error}</Message>
          <div className="flex flex-wrap gap-3">
            <Button
              kind="danger"
              busy={action.busy}
              onClick={() =>
                action.run(async () => {
                  await api(`/schedules/${session.id}/`, { method: 'PATCH', body: { is_active: false } })
                  onDone('The chamber time is stopped. Patients booked in it were told.')
                })
              }
            >
              Yes, stop it
            </Button>
            <Button kind="plain" disabled={action.busy} onClick={close}>
              No, keep it
            </Button>
          </div>
        </div>
      )}
    </li>
  )
}

function SessionForm({ session, doctor, onDone, close }) {
  const form = useForm(
    {
      weekday: String(session?.weekday ?? 0),
      start_time: session?.start_time.slice(0, 5) || '',
      end_time: session?.end_time.slice(0, 5) || '',
      slot_minutes: session?.slot_minutes ?? 15,
      room: session?.room || '',
    },
    async (values) => {
      if (session) await api(`/schedules/${session.id}/`, { method: 'PATCH', body: values })
      else await api('/schedules/', { method: 'POST', body: { ...values, doctor } })
      onDone(session ? 'The new time is saved. Patients whose time or serial changed were told.' : 'The chamber time is added. Patients can book it now.')
    },
  )
  return (
    <form onSubmit={form.onSubmit} className="space-y-4">
      {session && <p>Patients booked outside the new time will be told to choose a new time.</p>}
      <Message>{form.message}</Message>
      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="Day" options={WEEKDAYS.map((name, i) => [String(i), name])} {...form.field('weekday')} />
        <Field label="Room" optional maxLength={20} {...form.field('room')} />
        <Field label="From" type="time" required {...form.field('start_time')} />
        <Field label="To" type="time" required {...form.field('end_time')} />
        <Field label="Minutes for each patient" type="number" required min={5} max={120} {...form.field('slot_minutes')} />
      </div>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" busy={form.busy}>
          Save
        </Button>
        <Button kind="plain" disabled={form.busy} onClick={close}>
          Go back
        </Button>
      </div>
    </form>
  )
}
