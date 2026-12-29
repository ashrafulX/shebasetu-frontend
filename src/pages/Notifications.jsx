import { useState } from 'react'
import PagedList from '../components/PagedList'
import { Button, Message } from '../components/ui'
import { api } from '../lib/api'
import { formatDateTime } from '../lib/format'

export default function Notifications() {
  const [error, setError] = useState(null)
  const [turn, setTurn] = useState(0)

  async function markRead(path, done) {
    setError(null)
    try {
      await api(path, { method: 'POST' })
      window.dispatchEvent(new Event('notifications-read'))
      done()
    } catch (problem) {
      setError(problem.message)
    }
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Notifications</h1>
        <Button kind="plain" onClick={() => markRead('/notifications/read_all/', () => setTurn(turn + 1))}>
          Mark all as read
        </Button>
      </div>
      <div className="mb-3 empty:hidden">
        <Message>{error}</Message>
      </div>
      <PagedList key={turn} path="/notifications/" empty="You have no notifications.">
        {(item, reload) => (
          <li key={item.id} className={`rounded-lg border bg-white p-4 ${item.read_at ? 'border-gray-200' : 'border-teal-700'}`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className={item.read_at ? 'font-medium' : 'font-bold'}>
                {item.title}
                {!item.read_at && <span className="ml-2 text-sm font-medium text-teal-700">New</span>}
              </h2>
              <time className="text-sm text-gray-600">{formatDateTime(item.created_at)}</time>
            </div>
            <p className="mt-1 text-gray-800">{item.body}</p>
            {!item.read_at && (
              <button
                type="button"
                onClick={() => markRead(`/notifications/${item.id}/read/`, reload)}
                className="mt-2 font-medium text-teal-700 underline"
              >
                Mark as read
              </button>
            )}
          </li>
        )}
      </PagedList>
    </>
  )
}
