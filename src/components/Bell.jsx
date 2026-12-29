import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { formatDateTime } from '../lib/format'
import { markRead, NEWEST, newestAfter } from '../lib/notifications'
import { useApi } from '../lib/useApi'
import Icon from './Icon'

// The next check with the server puts back anything that could not be saved.
const read = (id) => markRead(id).catch(() => {})

/** The bell in the header, its short list, and a pop-up for whatever arrives while the page is open. */
export default function Bell() {
  const { data } = useApi(NEWEST, { every: 15000, keep: true })
  const items = data?.results
  const unread = items?.filter((n) => !n.read_at).length ?? 0
  const count = unread > 9 || (unread === items?.length && data?.next) ? '9+' : unread

  const { key } = useLocation()
  const [openAt, setOpenAt] = useState(null)
  const open = openAt === key
  const box = useRef(null)
  const button = useRef(null)
  useEffect(() => {
    if (!open) return
    const close = (event) => {
      if (event.type === 'keydown' ? event.key !== 'Escape' : box.current.contains(event.target)) return
      if (event.type === 'keydown') button.current.focus()
      setOpenAt(null)
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  // What was there when the page opened is in the bell; only later ones pop up.
  const [seen, setSeen] = useState(null)
  if (items && seen === null) setSeen(items[0]?.id ?? 0)
  const fresh = seen !== null && !open ? newestAfter(items ?? [], seen) : undefined

  useEffect(() => {
    document.title = unread ? `(${count}) SebaSetu` : 'SebaSetu'
    return () => {
      document.title = 'SebaSetu'
    }
  }, [unread, count])

  return (
    <div ref={box} className="relative">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-label={unread ? `Notifications, ${count} unread` : 'Notifications'}
        onClick={() => {
          setOpenAt(open ? null : key)
          if (items) setSeen(items[0]?.id ?? 0)
        }}
        className={`relative flex size-11 items-center justify-center rounded-full transition-colors hover:bg-gray-100 ${open ? 'bg-teal-50 text-teal-800' : 'text-gray-700'}`}
      >
        <Icon name="bell" className="size-6" />
        {unread > 0 && (
          <span className="absolute right-0.5 top-0.5 min-w-5 rounded-full bg-red-700 px-1 text-center text-xs font-bold leading-5 text-white">{count}</span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-13 z-20 w-96 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg max-sm:fixed max-sm:inset-x-3 max-sm:top-17 max-sm:w-auto">
          <div className="flex min-h-12 items-center justify-between border-b border-gray-200 px-4">
            <h2 className="font-semibold">Notifications</h2>
            {unread > 0 && (
              <button type="button" onClick={() => read()} className="py-2 text-sm font-medium text-teal-700 underline">
                Mark all as read
              </button>
            )}
          </div>
          {items?.length ? (
            <ul className="max-h-96 divide-y divide-gray-100 overflow-y-auto">
              {items.map((n) => (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => n.read_at || read(n.id)}
                    className={`flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-gray-50 ${n.read_at ? '' : 'bg-teal-50'}`}
                  >
                    <span className={`mt-2 size-2 shrink-0 rounded-full ${n.read_at ? 'bg-transparent' : n.kind === 'URGENT' ? 'bg-red-700' : 'bg-teal-700'}`} />
                    <span>
                      <span className={`block ${n.read_at ? 'font-medium' : 'font-semibold'}`}>
                        {n.title}
                        {!n.read_at && <span className="sr-only"> (unread)</span>}
                      </span>
                      <span className="block text-sm text-gray-700">{n.body}</span>
                      <time className="text-sm text-gray-500">{formatDateTime(n.created_at)}</time>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-8 text-center text-gray-600">You have no notifications.</p>
          )}
          <Link to="/notifications" className="block border-t border-gray-200 py-3 text-center font-medium text-teal-700 hover:bg-gray-50">
            See all
          </Link>
        </div>
      )}

      <div aria-live="assertive">{fresh && <PopUp key={fresh.id} item={fresh} onClose={() => setSeen(fresh.id)} />}</div>
    </div>
  )
}

function PopUp({ item, onClose }) {
  const urgent = item.kind === 'URGENT'
  const latest = useRef(onClose)
  useEffect(() => {
    latest.current = onClose
  })
  useEffect(() => {
    if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(200)
    // An urgent one, such as "It is your turn", stays until the person closes it.
    if (urgent) return
    const timer = setTimeout(() => latest.current(), 12000)
    return () => clearTimeout(timer)
  }, [urgent])
  return (
    <div className={`fixed bottom-4 right-4 z-30 w-88 rounded-xl border-l-4 bg-white p-4 shadow-xl ring-1 ring-gray-200 max-sm:inset-x-3 max-sm:w-auto ${urgent ? 'border-red-700' : 'border-teal-700'}`}>
      <div className="flex gap-3">
        <Icon name="bell" className={`mt-0.5 size-6 ${urgent ? 'text-red-700' : 'text-teal-700'}`} />
        <div className="grow">
          <p className="font-semibold">{item.title}</p>
          <p className="text-gray-700">{item.body}</p>
          <button
            type="button"
            onClick={() => {
              onClose()
              read(item.id)
            }}
            className="mt-2 min-h-11 rounded-lg bg-teal-700 px-4 font-semibold text-white hover:bg-teal-800"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  )
}
