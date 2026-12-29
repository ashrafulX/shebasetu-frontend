import { formatMoney, formatTime } from '../lib/format'
import { Facts, LinkButton } from './ui'

const initials = (name) =>
  name
    .replace(/^Dr\.?\s+/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')

export default function DoctorCard({ doctor }) {
  const times = doctor.schedules.map((s) => `${s.weekday_name} ${formatTime(s.start_time)} – ${formatTime(s.end_time)}`)
  return (
    <li className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-xs sm:p-5">
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-full bg-teal-50 font-bold ring-1 ring-teal-200 text-teal-800">
          {initials(doctor.name)}
        </span>
        <div className="min-w-0">
          <h3 className="text-lg font-semibold">{doctor.name}</h3>
          <p className="text-gray-600">
            {doctor.specialty}
            {doctor.qualification && ` · ${doctor.qualification}`}
          </p>
        </div>
      </div>
      <Facts
        items={[
          ['Branch', doctor.branch_name || doctor.clinic_name],
          ['Fee', formatMoney(doctor.consultation_fee)],
          ['Sits on', times.length ? times.map((line) => <span key={line} className="block">{line}</span>) : null],
        ]}
      />
      {times.length > 0 ? (
        <LinkButton to={`/doctors/${doctor.id}`} aria-label={`See free times of ${doctor.name}`} className="mt-auto justify-center">
          See free times
        </LinkButton>
      ) : (
        <p className="mt-auto text-gray-600">No chamber days now</p>
      )}
    </li>
  )
}
