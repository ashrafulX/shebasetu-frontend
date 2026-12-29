import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { StatusBadge } from '../components/AppointmentCard'
import { BackLink, Button, Card, Empty, Facts, LinkButton, Loaded, Message } from '../components/ui'
import { api } from '../lib/api'
import { formatTime } from '../lib/format'
import { useAction } from '../lib/useAction'
import { usePrefetch } from '../lib/prefetch'
import { useApi } from '../lib/useApi'
import { visitNeeds } from './Visit'

export default function Queue() {
  const { id } = useParams()
  const { user } = useAuth()
  const request = useApi(`/queues/${id}/`, { every: 10000, keep: true })
  const inside = request.data?.appointments.filter((a) => user.role === 'DOCTOR' && a.status === 'IN_CONSULTATION') ?? []
  usePrefetch(inside.map((a) => visitNeeds(a.id)))
  return (
    <>
      <BackLink to="/">Home</BackLink>
      <Loaded request={request}>
        {(queue) => (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Queue of {queue.doctor_name}</h1>
              <p className="text-gray-600">
                Today, {formatTime(queue.start_time)} – {formatTime(queue.end_time)}
                {queue.room && ` · Room ${queue.room}`}
              </p>
            </div>
            <Card>
              <Facts items={[['Now serving', queue.now_serving ?? '—'], ['Waiting', queue.waiting_count], ['Minutes for each patient', queue.pace_minutes]]} />
              {user.role === 'DOCTOR' && <DoctorNext queue={queue} onChange={request.reload} />}
            </Card>
            {queue.appointments.length ? (
              <ul className="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white shadow-xs px-4">
                {queue.appointments.map((a) => (
                  <Row key={a.id} item={a} doctorView={user.role === 'DOCTOR'} onChange={request.reload} />
                ))}
              </ul>
            ) : (
              <Empty>Nobody has booked for today.</Empty>
            )}
          </div>
        )}
      </Loaded>
    </>
  )
}

function DoctorNext({ queue, onChange }) {
  const navigate = useNavigate()
  const action = useAction()
  const current = queue.appointments.find((a) => a.status === 'IN_CONSULTATION')
  const next = () =>
    action.run(async () => {
      try {
        const appointment = await api(`/queues/${queue.id}/call_next/`, { method: 'POST' })
        navigate(`/visit/${appointment.id}`, { state: { queue: queue.id } })
      } catch (error) {
        onChange()
        throw error
      }
    })
  return (
    <div className="mt-4 space-y-3 border-t border-gray-200 pt-4">
      <Message>{action.error}</Message>
      {current ? (
        <>
          <p>
            Serial {current.serial}, <strong>{current.patient_name}</strong>, is with you now.
          </p>
          <LinkButton to={`/visit/${current.id}`} state={{ queue: queue.id }}>
            Open visit
          </LinkButton>
        </>
      ) : queue.waiting_count ? (
        <Button busy={action.busy} onClick={next}>
          Call next patient
        </Button>
      ) : (
        <p className="text-gray-600">Nobody is waiting. Patients appear here after the front desk checks them in.</p>
      )}
    </div>
  )
}

function Row({ item, doctorView, onChange }) {
  const action = useAction()
  const canCheckIn = !doctorView && ['BOOKED', 'NO_SHOW'].includes(item.status)
  return (
    <li className="py-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="w-9 text-xl font-bold">{item.serial}</span>
        <div className="min-w-40 grow">
          <Link to={`/patients/${item.patient}`} className="font-semibold text-teal-700 underline">
            {item.patient_name}
          </Link>
          <p className="text-sm text-gray-600">
            Booked for {formatTime(item.start_time)}
            {item.status === 'CHECKED_IN' && item.estimated_time && ` · turn around ${formatTime(item.estimated_time)}`}
            {item.missed_calls > 0 && ` · missed ${item.missed_calls} ${item.missed_calls === 1 ? 'call' : 'calls'}`}
          </p>
          {item.reason && <p className="text-sm">{item.reason}</p>}
        </div>
        <StatusBadge status={item.status} />
        {canCheckIn && (
          <Button
            busy={action.busy}
            aria-label={`Check in ${item.patient_name}`}
            onClick={() =>
              action.run(async () => {
                await api(`/appointments/${item.id}/check_in/`, { method: 'POST' })
                onChange()
              })
            }
          >
            Check in
          </Button>
        )}
        {doctorView && item.status === 'COMPLETED' && (
          <Link to={`/visit/${item.id}`} state={{ queue: Number(item.schedule) }} className="py-1 font-medium text-teal-700 underline">
            See notes
          </Link>
        )}
        {!doctorView && item.status === 'BOOKED' && (
          <Link to={`/appointments/${item.id}`} className="py-1 font-medium text-teal-700 underline">
            Change<span className="sr-only"> the appointment of {item.patient_name}</span>
          </Link>
        )}
      </div>
      <div className="mt-2 empty:hidden">
        <Message>{action.error}</Message>
      </div>
    </li>
  )
}
