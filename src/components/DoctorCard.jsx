import { formatMoney } from '../lib/format'
import { sittingTimes } from '../lib/schedule'
import { LinkButton } from './ui'

const initials = (name) =>
  name
    .replace(/^Dr\.?\s+/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')

export default function DoctorCard({ doctor }) {
  const times = sittingTimes(doctor.schedules)
  return (
    <li className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-xs sm:p-5">
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-full bg-teal-50 font-semibold text-teal-800">
          {initials(doctor.name)}
        </span>
        <div className="min-w-0">
          <h3 className="text-lg font-semibold tracking-tight">{doctor.name}</h3>
          <p className="font-medium text-teal-800">{doctor.specialty}</p>
          {doctor.qualification && <p className="text-sm text-gray-600">{doctor.qualification}</p>}
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-gray-100 pt-4 sm:grid-cols-[1fr_1fr_2fr]">
        <Fact name="Branch">{doctor.branch_name || doctor.clinic_name}</Fact>
        <Fact name="Fee">{formatMoney(doctor.consultation_fee)}</Fact>
        {times.length > 0 && (
          <Fact name="Sits on" className="max-sm:col-span-2">
            {times.map(([days, hours]) => (
              <span key={hours} className="block">
                {days}
                <span className="block text-sm text-gray-600">{hours}</span>
              </span>
            ))}
          </Fact>
        )}
      </dl>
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

const Fact = ({ name, className, children }) => (
  <div className={className}>
    <dt className="text-sm text-gray-500">{name}</dt>
    <dd>{children}</dd>
  </div>
)
