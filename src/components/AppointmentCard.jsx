import { Link } from 'react-router-dom'
import { formatDate, formatTime } from '../lib/format'
import { Facts } from './ui'

export const STATUS = {
  BOOKED: ['Booked', 'bg-teal-50 text-teal-900'],
  CHECKED_IN: ['Waiting', 'bg-amber-50 text-amber-900'],
  IN_CONSULTATION: ['With the doctor', 'bg-amber-50 text-amber-900'],
  COMPLETED: ['Completed', 'bg-gray-100 text-gray-800'],
  CANCELLED: ['Cancelled', 'bg-gray-100 text-gray-800'],
  NO_SHOW: ['Missed', 'bg-red-50 text-red-900'],
  NEEDS_RESCHEDULE: ['Choose a new time', 'bg-red-50 text-red-900'],
}

export const isOpen = (a) => ['BOOKED', 'CHECKED_IN', 'IN_CONSULTATION', 'NEEDS_RESCHEDULE'].includes(a.status)

export function StatusBadge({ status }) {
  const [label, look] = STATUS[status]
  return <span className={`rounded-md px-2 py-1 text-sm font-medium ${look}`}>{label}</span>
}

export function AppointmentSummary({ item, showPatient = false }) {
  return (
    <>
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold">{showPatient ? item.patient_name : item.doctor_name}</h2>
          <p className="text-gray-600">{showPatient ? item.doctor_name : item.specialty}</p>
        </div>
        <StatusBadge status={item.status} />
      </div>
      <Facts
        items={[
          ['Date', formatDate(item.date)],
          ['Time', formatTime(item.start_time)],
          ['Serial', item.serial],
          ['Branch', item.branch_name || item.clinic_name],
          ['Room', item.room],
          ['Problem', item.reason],
        ]}
      />
      {item.status === 'NEEDS_RESCHEDULE' && (
        <p className="mt-3 text-red-800">
          The doctor is not available at this time{item.cancel_reason && ` (${item.cancel_reason})`}. Please choose a new time.
        </p>
      )}
    </>
  )
}

/** `to` makes the card open the appointment's own page. */
export default function AppointmentCard({ item, showPatient, to }) {
  return (
    <li className="rounded-xl border border-gray-200 bg-white shadow-xs p-4">
      <AppointmentSummary item={item} showPatient={showPatient} />
      {to && (
        <Link to={to} className="mt-3 inline-block py-1 font-medium text-teal-700 underline">
          {item.status === 'COMPLETED' && !showPatient ? "See doctor's advice" : isOpen(item) ? 'Open or change' : 'See details'}
          <span className="sr-only"> for {showPatient ? item.patient_name : item.doctor_name}</span>
        </Link>
      )}
    </li>
  )
}
