import { api } from './api'
import { change, refresh } from './cache'

/** Newest first, and only this person's own. The bell and the full page share this address. */
export const MY_NOTIFICATIONS = '/notifications/?mine=true'
export const NEWEST = `${MY_NOTIFICATIONS}&page=1`

/** Marks one notification, or all without an id. The screen changes at once and is checked with the server after it. */
export async function markRead(id) {
  const now = new Date().toISOString()
  change('/notifications/', (data) => ({
    ...data,
    results: data.results.map((n) => (n.read_at || (id && n.id !== id) ? n : { ...n, read_at: now })),
  }))
  try {
    await api(id ? `/notifications/${id}/read/` : '/notifications/read_all/', { method: 'POST' })
  } finally {
    refresh('/notifications/')
  }
}

/** The newest unread one that came after `seen`, the last id this person already had on screen. */
export const newestAfter = (items, seen) => items.find((n) => !n.read_at && n.id > seen)
