import { useAuth } from '../auth/AuthContext'
import { formatTime } from '../lib/format'
import { usePrefetch } from '../lib/prefetch'
import { useApi } from '../lib/useApi'
import { Empty, Facts, LinkButton, Loaded } from './ui'

/** Today's queues, and which of them are this person's: a doctor's own, or those of the front desk's branch. */
export function useSessions() {
  const { user } = useAuth()
  const request = useApi('/queues/', { every: 20000, keep: true })
  const mine = (q) => (user.role === 'DOCTOR' ? q.doctor_id === user.doctor_id : !user.branch || !q.branch_id || q.branch_id === user.branch)
  return { request, mine }
}

export default function Sessions() {
  const { request, mine } = useSessions()
  usePrefetch((request.data || []).filter(mine).map((q) => `/queues/${q.id}/`))
  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold">Today's queues</h2>
      <Loaded request={request}>
        {(queues) => {
          const shown = queues.filter(mine)
          if (!shown.length) return <Empty>No doctor sits today.</Empty>
          return (
            <ul className="space-y-3">
              {shown.map((q) => (
                <li key={q.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white shadow-xs p-4">
                  <div className="space-y-2">
                    <div>
                      <h3 className="text-lg font-semibold">{q.doctor_name}</h3>
                      <p className="text-gray-600">
                        {formatTime(q.start_time)} – {formatTime(q.end_time)}
                        {q.room && ` · Room ${q.room}`}
                        {q.branch_name && ` · ${q.branch_name}`}
                      </p>
                    </div>
                    <Facts
                      items={[
                        ['Now serving', q.now_serving ?? '—'],
                        ['Waiting', q.waiting_count],
                        ['Finished', q.completed_count],
                        ['Total', q.total_count],
                      ]}
                    />
                  </div>
                  <LinkButton to={`/queue/${q.id}`} aria-label={`Open the queue of ${q.doctor_name}`}>
                    Open queue
                  </LinkButton>
                </li>
              ))}
            </ul>
          )
        }}
      </Loaded>
    </section>
  )
}
