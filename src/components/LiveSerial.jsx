import { useEffect } from 'react'
import { formatTime, minutesUntil } from '../lib/format'
import { useApi } from '../lib/useApi'
import { Card, Message, Skeleton } from './ui'

export const isLive = (a, day) => a.date === day && ['BOOKED', 'CHECKED_IN', 'IN_CONSULTATION'].includes(a.status)

/** Asks for the queue every 15 seconds while the page is on screen. */
export default function LiveSerial({ id, status, title = 'Live serial', action, onStatusChange }) {
  const { data: live, error, stale } = useApi(`/appointments/${id}/live/`, { every: 15000, keep: true })
  useEffect(() => {
    if (live && live.status !== status) onStatusChange()
  }, [live, status, onStatusChange])

  return (
    <Card title={title} action={action}>
      {live ? (
        <div aria-live="polite" className="space-y-4">
          <dl className="grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
            <Tile name="Your serial" value={live.my_serial} strong />
            <Tile name="Now with the doctor" value={live.now_serving ?? '—'} />
            <Tile name="Before you" value={live.ahead ?? '—'} />
            <Tile name="Your turn around" value={live.estimated_time && live.status !== 'IN_CONSULTATION' ? formatTime(live.estimated_time) : '—'} small />
          </dl>
          <Advice live={live} />
        </div>
      ) : (
        !error && <Skeleton rows={2} />
      )}
      {error || stale ? (
        <div className="mt-3">
          <Message>Cannot update the serial now. We keep trying.</Message>
        </div>
      ) : (
        <p className="mt-3 text-sm text-gray-600">Updates by itself. The time can change.</p>
      )}
    </Card>
  )
}

const Tile = ({ name, value, strong, small }) => (
  <div className={`flex flex-col justify-between gap-1 rounded-lg p-3 ${strong ? 'bg-teal-700 text-white' : 'bg-gray-100'}`}>
    <dt className="text-sm">{name}</dt>
    <dd className={`font-bold ${small ? 'py-1 text-2xl' : 'text-4xl'}`}>{value}</dd>
  </div>
)

function Advice({ live }) {
  const { status, ahead, room, estimated_time: time } = live
  const near = status !== 'IN_CONSULTATION' && ahead != null && ahead <= 2
  const look = status === 'IN_CONSULTATION' ? 'bg-teal-700 text-white' : near ? 'bg-amber-100 text-amber-950' : 'bg-teal-50 text-teal-950'
  const left = time ? minutesUntil(time) : 0
  return (
    <div className={`rounded-lg px-4 py-3 ${look}`}>
      <p className="text-lg font-semibold">
        {status === 'IN_CONSULTATION' ? `It is your turn. Please go to ${room ? `room ${room}` : "the doctor's room"}.` : near ? 'Your turn is near. Please be ready.' : left > 0 ? `About ${duration(left)} left` : 'Please wait. We will call you.'}
      </p>
      {status === 'BOOKED' && <p>When you arrive, please tell the front desk.</p>}
    </div>
  )
}

const duration = (minutes) => (minutes < 60 ? `${minutes} minutes` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`)
