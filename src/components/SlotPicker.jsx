import { useEffect } from 'react'
import { formatDay, formatTime } from '../lib/format'
import { sittingDates } from '../lib/schedule'
import { prefetch, useApi } from '../lib/useApi'
import { Empty, Loaded } from './ui'

const choice = (on) =>
  `min-h-11 rounded-lg border px-2 py-2 font-medium ${on ? 'border-teal-700 bg-teal-700 text-white' : 'border-gray-400 bg-white hover:bg-gray-100'}`

/** Choose a day, then a free time. `value` is { date, schedule, start_time }. */
export default function SlotPicker({ doctor, value, onChange, turn }) {
  const dates = sittingDates(doctor.schedules)
  const slots = (date) => `/doctors/${doctor.id}/slots/?date=${date}`
  const soon = dates.slice(0, 4).map(slots).join(' ')
  useEffect(() => {
    if (soon) soon.split(' ').forEach((path) => prefetch(path))
  }, [soon])
  if (!dates.length) return <Empty>This doctor has no chamber days at the moment. Please choose another doctor.</Empty>
  return (
    <div className="space-y-5">
      <fieldset>
        <legend className="mb-2 font-semibold">1. Choose a day</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {dates.map((date) => (
            <button key={date} type="button" aria-pressed={value.date === date} className={choice(value.date === date)} onPointerEnter={() => prefetch(slots(date))} onClick={() => onChange({ date })}>
              {formatDay(date)}
            </button>
          ))}
        </div>
      </fieldset>
      {value.date && <Times key={`${value.date}-${turn}`} doctor={doctor} value={value} onChange={onChange} />}
    </div>
  )
}

function Times({ doctor, value, onChange }) {
  const request = useApi(`/doctors/${doctor.id}/slots/?date=${value.date}`, { maxAge: 10000, keep: true })
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">2. Choose a time</legend>
      <Loaded request={request}>
        {(sessions) => {
          const free = sessions.flatMap((s) =>
            s.slots.filter((slot) => slot.status === 'available').map((slot) => ({ ...slot, schedule: s.schedule_id })),
          )
          const own = sessions.flatMap((s) => s.slots.filter((slot) => slot.status === 'own_visit').map((slot) => formatTime(slot.start_time)))
          const note = own.length > 0 && (
            <p className="mt-3 text-sm text-gray-600">
              Not shown: {own.join(', ')}, because you have another appointment then.
            </p>
          )
          if (!free.length) {
            const away = sessions.some((s) => s.slots.some((slot) => slot.status === 'doctor_away'))
            return (
              <>
                <Empty>{away ? 'The doctor is away on this day.' : 'No free time is left on this day.'} Please choose another day.</Empty>
                {note}
              </>
            )
          }
          return (
            <>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {free.map((slot) => {
                  const on = value.schedule === slot.schedule && value.start_time === slot.start_time
                  return (
                    <button
                      key={`${slot.schedule}-${slot.start_time}`}
                      type="button"
                      aria-pressed={on}
                      className={choice(on)}
                      onClick={() => onChange({ date: value.date, schedule: slot.schedule, start_time: slot.start_time })}
                    >
                      {formatTime(slot.start_time)}
                    </button>
                  )
                })}
              </div>
              {note}
            </>
          )
        }}
      </Loaded>
    </fieldset>
  )
}
