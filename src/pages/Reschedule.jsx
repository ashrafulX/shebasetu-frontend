import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { BackLink, Card, Loaded } from '../components/ui'
import { api } from '../lib/api'
import { formatDate, formatTime } from '../lib/format'
import { useApi } from '../lib/useApi'
import { ChooseAndConfirm } from './Book'

export default function Reschedule() {
  const { id } = useParams()
  const appointment = useApi(`/appointments/${id}/`)
  return (
    <>
      <BackLink to={`/appointments/${id}`}>Back to appointment</BackLink>
      <h1 className="text-2xl font-bold tracking-tight">Choose a new time</h1>
      <Loaded request={appointment}>{(a) => <NewTime appointment={a} />}</Loaded>
    </>
  )
}

function NewTime({ appointment }) {
  const doctor = useApi(`/doctors/${appointment.doctor}/`)
  const [slot, setSlot] = useState({})
  return (
    <>
      <p className="mb-5 text-gray-600">
        {appointment.doctor_name}. Old time: {formatDate(appointment.date)}, {formatTime(appointment.start_time)}
      </p>
      <Card>
        <Loaded request={doctor}>
          {(d) => (
            <ChooseAndConfirm
              doctor={d}
              slot={slot}
              setSlot={setSlot}
              button="Confirm new time"
              send={(body) => api(`/appointments/${appointment.id}/reschedule/`, { method: 'POST', body })}
              done="moved"
            />
          )}
        </Loaded>
      </Card>
    </>
  )
}
