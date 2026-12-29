import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { WithPatient } from '../components/PatientRecord'
import SlotPicker from '../components/SlotPicker'
import { BackLink, Button, Card, Facts, Field, LinkButton, Loaded, Message } from '../components/ui'
import { api } from '../lib/api'
import { formatDate, formatMoney, formatTime } from '../lib/format'
import { useAction } from '../lib/useAction'
import { useApi } from '../lib/useApi'

export default function Book() {
  const { id } = useParams()
  const { user } = useAuth()
  const doctor = useApi(`/doctors/${id}/`, { keep: true })
  return (
    <>
      <BackLink to="/doctors">All doctors</BackLink>
      <Loaded request={doctor}>
        {(d) => (
          <>
            <h1 className="text-2xl font-bold tracking-tight">Book {d.name}</h1>
            <p className="mb-5 text-gray-600">
              {d.specialty} · {d.branch_name || d.clinic_name} · Fee {formatMoney(d.consultation_fee)}
            </p>
            {user ? <WithPatient>{(patient) => <BookForm doctor={d} patient={patient} />}</WithPatient> : <GuestTimes doctor={d} />}
          </>
        )}
      </Loaded>
    </>
  )
}

/** Guests see the free times. Signing in brings them back here with the same time chosen. */
function GuestTimes({ doctor }) {
  const [slot, setSlot] = useState({})
  const back = { from: { pathname: `/doctors/${doctor.id}`, state: { slot } } }
  return (
    <Card>
      <SlotPicker doctor={doctor} value={slot} onChange={setSlot} />
      {slot.start_time && (
        <div className="mt-5 space-y-4 border-t border-gray-200 pt-5">
          <h2 className="font-semibold">3. Sign in to book</h2>
          <p>
            You chose {formatDate(slot.date)} at {formatTime(slot.start_time)}. This time is yours only after you confirm the booking.
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <LinkButton to="/login" state={back}>
              Sign in
            </LinkButton>
            <Link to="/register" state={back} className="font-medium text-teal-700 underline">
              New patient? Create an account
            </Link>
          </div>
        </div>
      )}
    </Card>
  )
}

export function BookForm({ doctor, patient, forPatient = false }) {
  const [slot, setSlot] = useState(useLocation().state?.slot || {})
  const [reason, setReason] = useState('')
  return (
    <Card>
      <ChooseAndConfirm
        doctor={doctor}
        slot={slot}
        setSlot={setSlot}
        button="Confirm booking"
        summary={[['Patient', patient.full_name]]}
        send={(body) => api('/appointments/', { method: 'POST', body: { ...body, reason, ...(forPatient && { patient: patient.id }) } })}
        done="booked"
      >
        <Field label="What is the problem?" optional maxLength={300} placeholder="For example: chest pain for 3 days" value={reason} onChange={(e) => setReason(e.target.value)} />
      </ChooseAndConfirm>
    </Card>
  )
}

/** Shared by booking and changing the time. */
export function ChooseAndConfirm({ doctor, slot, setSlot, summary = [], button, send, done, children }) {
  const navigate = useNavigate()
  const action = useAction()
  const [turn, setTurn] = useState(0)

  const confirm = () =>
    action.run(async () => {
      try {
        const appointment = await send({ schedule: slot.schedule, date: slot.date, start_time: slot.start_time })
        navigate(`/appointments/${appointment.id}`, { replace: true, state: { done } })
      } catch (error) {
        // Somebody else took the time or the doctor went on leave: show what is free now.
        if (error.status === 409 || error.code === 'slot_past') {
          setSlot({ date: slot.date })
          setTurn((n) => n + 1)
        }
        throw error
      }
    })

  return (
    <div className="space-y-5">
      <SlotPicker doctor={doctor} value={slot} onChange={setSlot} turn={turn} />
      <Message>{action.error}</Message>
      {slot.start_time && (
        <div className="space-y-4 border-t border-gray-200 pt-5">
          <h2 className="font-semibold">3. Check and confirm</h2>
          <Facts
            items={[
              ...summary,
              ['Doctor', doctor.name],
              ['Branch', doctor.branch_name || doctor.clinic_name],
              ['Date', formatDate(slot.date)],
              ['Time', formatTime(slot.start_time)],
            ]}
          />
          {children}
          <Button busy={action.busy} onClick={confirm} className="w-full sm:w-auto">
            {button}
          </Button>
        </div>
      )}
    </div>
  )
}
