import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { isDesk } from '../auth/roles'
import { AppointmentSummary } from '../components/AppointmentCard'
import ConsultationNotes from '../components/ConsultationNotes'
import LiveSerial, { isLive } from '../components/LiveSerial'
import { BackLink, Button, Card, LinkButton, Loaded, Message } from '../components/ui'
import { api } from '../lib/api'
import { today } from '../lib/format'
import { useAction } from '../lib/useAction'
import { useApi } from '../lib/useApi'

const DONE = { booked: 'Your appointment is booked.', moved: 'Your appointment has a new time.' }

export default function Appointment() {
  const { id } = useParams()
  const { state } = useLocation()
  const { user } = useAuth()
  const desk = isDesk(user)
  const request = useApi(`/appointments/${id}/`, { keep: true })
  return (
    <>
      <BackLink to="/appointments">All appointments</BackLink>
      <Loaded request={request}>
        {(a) => (
          <div className="space-y-5">
            <h1 className="text-2xl font-bold tracking-tight">Appointment</h1>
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
            {!desk && isLive(a, today()) && (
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
