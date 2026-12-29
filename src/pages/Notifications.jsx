import { useState } from 'react'
import PagedList from '../components/PagedList'
import { Button, Message } from '../components/ui'
import { api } from '../lib/api'
import { refresh } from '../lib/cache'
import { formatDateTime } from '../lib/format'

export default function Notifications() {
  const [error, setError] = useState(null)

  async function markRead(path) {
    setError(null)
    try {
      await api(path, { method: 'POST' })
      refresh('/notifications/') // this list and the number in the menu
    } catch (problem) {
      setError(problem.message)
    }
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
        <Button kind="plain" onClick={() => markRead('/notifications/read_all/')}>
          Mark all as read
        </Button>
      </div>
      <div className="mb-3 empty:hidden">
        <Message>{error}</Message>
      </div>
      <PagedList path="/notifications/" empty="You have no notifications.">
        {(item) => (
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
                onClick={() => markRead(`/notifications/${item.id}/read/`)}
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
