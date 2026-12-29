import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { isDesk } from '../auth/roles'
import { AppointmentSummary } from '../components/AppointmentCard'
import ConsultationNotes from '../components/ConsultationNotes'
import { BackLink, Button, Card, LinkButton, Loaded, Message } from '../components/ui'
import { api } from '../lib/api'
import { formatTime, today } from '../lib/format'
import { useAction } from '../lib/useAction'
import { useApi } from '../lib/useApi'

const DONE = { booked: 'Your appointment is booked.', moved: 'Your appointment has a new time.' }

export default function Appointment() {
  const { id } = useParams()
  const { state } = useLocation()
  const { user } = useAuth()
  const desk = isDesk(user)
  const request = useApi(`/appointments/${id}/`)
  return (
    <>
      <BackLink to="/appointments">All appointments</BackLink>
      <Loaded request={request}>
        {(a) => (
          <div className="space-y-5">
            <h1 className="text-2xl font-semibold">Appointment</h1>
            {a.status === 'BOOKED' && <Message kind="success">{DONE[state?.done]?.replace('Your', desk ? 'The' : 'Your')}</Message>}
            <Card>
              <AppointmentSummary item={a} showPatient={desk} />
              {desk && (
                <Link to={`/patients/${a.patient}`} className="mt-3 inline-block py-1 font-medium text-teal-700 underline">
                  Open patient
                </Link>
              )}
              <Actions appointment={a} desk={desk} onChange={request.reload} />
            </Card>
            {!desk && a.date === today() && ['BOOKED', 'CHECKED_IN', 'IN_CONSULTATION'].includes(a.status) && (
              <LiveSerial id={a.id} status={a.status} onStatusChange={request.reload} />
            )}
            {!desk && a.status === 'COMPLETED' && <Prescription appointment={a} />}
          </div>
        )}
      </Loaded>
    </>
  )
}

function Actions({ appointment, desk, onChange }) {
  const [asking, setAsking] = useState(false)
  const action = useAction()
  if (!['BOOKED', 'NEEDS_RESCHEDULE'].includes(appointment.status)) return null

  const cancel = () =>
    action.run(async () => {
      await api(`/appointments/${appointment.id}/cancel/`, { method: 'POST', body: { reason: desk ? 'Cancelled at the front desk' : 'Cancelled by the patient' } })
      onChange()
    })

  return (
    <div className="mt-4 space-y-3 border-t border-gray-200 pt-4">
      <Message>{action.error}</Message>
      {asking ? (
        <div role="group" aria-label="Cancel appointment" className="space-y-3">
          <p className="font-medium">Do you want to cancel this appointment? You cannot undo this.</p>
          <div className="flex flex-wrap gap-3">
            <Button kind="danger" busy={action.busy} onClick={cancel}>
              Yes, cancel it
            </Button>
            <Button kind="plain" disabled={action.busy} onClick={() => setAsking(false)}>
              No, keep it
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-3">
          <LinkButton to={`/appointments/${appointment.id}/reschedule`}>
            {appointment.status === 'BOOKED' ? 'Change time' : 'Choose a new time'}
          </LinkButton>
          <Button kind="plain" onClick={() => setAsking(true)}>
            Cancel appointment
          </Button>
        </div>
      )}
    </div>
  )
}

/** Asks for the queue every 15 seconds while the page is on screen. */
function LiveSerial({ id, status, onStatusChange }) {
  const [live, setLive] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let current = true
    const check = async () => {
      if (document.hidden) return
      try {
        const data = await api(`/appointments/${id}/live/`)
        if (!current) return
        setLive(data)
        setFailed(false)
        if (data.status !== status) onStatusChange()
      } catch {
        if (current) setFailed(true)
      }
    }
    check()
    const timer = setInterval(check, 15000)
    document.addEventListener('visibilitychange', check)
    return () => {
      current = false
      clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
    }
  }, [id, status, onStatusChange])

  return (
    <Card title="Live serial">
      {live && (
        <div aria-live="polite">
          <dl className="grid grid-cols-2 gap-3 text-center">
            <div className="rounded-md bg-gray-100 p-4">
              <dt>Now with the doctor</dt>
              <dd className="text-4xl font-bold">{live.now_serving ?? '—'}</dd>
            </div>
            <div className="rounded-md bg-teal-50 p-4">
              <dt>Your serial</dt>
              <dd className="text-4xl font-bold text-teal-700">{live.my_serial}</dd>
            </div>
          </dl>
          <p className="mt-4 text-lg font-medium">{explain(live)}</p>
          {live.estimated_time && live.status !== 'IN_CONSULTATION' && (
            <p>
              Your turn is around <strong>{formatTime(live.estimated_time)}</strong>. This can change.
            </p>
          )}
        </div>
      )}
      {failed ? <Message>Cannot update the serial now. We keep trying.</Message> : <p className="mt-3 text-sm text-gray-600">Updates by itself. You do not need to refresh.</p>}
    </Card>
  )
}

function explain({ status, ahead, room }) {
  if (status === 'IN_CONSULTATION') return `It is your turn. Please go to room ${room}.`
  const wait = ahead === 0 ? 'You are next.' : ahead > 0 ? `${ahead} ${ahead === 1 ? 'person is' : 'people are'} before you.` : ''
  if (status === 'BOOKED') return `${wait} When you arrive, please tell the front desk.`.trim()
  return wait || 'Please wait. We will call you.'
}

function Prescription({ appointment }) {
  const history = useApi(`/patients/${appointment.patient}/history/`)
  return (
    <Card title="Doctor's advice">
      <Loaded request={history}>
        {(data) => {
          const note = data.appointments.find((a) => a.id === appointment.id)?.consultation
          if (!note) return <p className="text-gray-600">The doctor has not written anything for this visit.</p>
          return <ConsultationNotes note={note} />
        }}
      </Loaded>
      <Button kind="plain" className="mt-4 print:hidden" onClick={() => window.print()}>
        Print
      </Button>
    </Card>
  )
}
