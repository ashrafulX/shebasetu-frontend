/**
 * Everything the pages have loaded, in one place. Two parts of the screen that need
 * the same address share one request and one copy.
 */
const EMPTY = { data: null, error: null, stale: false, at: 0 }
let entries = new Map()

function entryOf(key) {
  if (!entries.has(key)) entries.set(key, { state: EMPTY, listeners: new Set(), fetcher: null, request: null, turn: 0, expired: false })
  return entries.get(key)
}

export const read = (key) => entries.get(key)?.state ?? EMPTY

export function subscribe(key, listener) {
  const entry = entryOf(key)
  entry.listeners.add(listener)
  return () => {
    entry.listeners.delete(listener)
    const old = entry.expired || entry.state.error || entry.state.stale
    if (!entry.listeners.size && old && entries.get(key) === entry) entries.delete(key)
  }
}

export function load(key, fetcher) {
  const entry = entryOf(key)
  entry.fetcher = fetcher
  if (entry.request) return entry.request
  entry.expired = false
  const turn = ++entry.turn
  const request = fetcher().then(
    (data) => finish({ data, error: null, stale: false, at: Date.now() }),
    // When a repeat fails, the last data stays on screen and is marked as old.
    (error) => finish(entry.state.data ? { ...entry.state, stale: true } : { ...EMPTY, error, at: Date.now() }),
  )
  function finish(state) {
    // A newer request, started after a change, has the last word.
    if (turn !== entry.turn) return
    entry.request = null
    entry.state = state
    entry.listeners.forEach((listener) => listener())
    if (state.error && !entry.listeners.size && entries.get(key) === entry) entries.delete(key) // ask again when it is needed
  }
  entry.request = request
  return request
}

/** Keeps an answer that came as part of another one, unless a newer one is here or on its way. */
export function put(key, data, at) {
  const entry = entryOf(key)
  if (entry.request || entry.expired || entry.state.at >= at) return
  entry.state = { data, error: null, stale: false, at }
  entry.listeners.forEach((listener) => listener())
}

/** Changes what is on screen before the server has answered. */
export function change(start, update) {
  for (const [key, entry] of entries) {
    if (!key.startsWith(start) || !entry.state.data) continue
    entry.state = { ...entry.state, data: update(entry.state.data) }
    entry.listeners.forEach((listener) => listener())
  }
}

export const isFresh = (key, maxAge) => {
  const entry = entries.get(key)
  return Boolean(entry?.state.data && !entry.expired && !entry.state.stale && Date.now() - entry.state.at < maxAge)
}

/** After any change on the server nothing loaded before it can be trusted. What is on screen stays until it is loaded again. */
export function expireAll() {
  for (const [key, entry] of entries) {
    entry.expired = true
    entry.request = null
    if (!entry.listeners.size) entries.delete(key)
  }
}

/** Loads again what is on screen now and starts with this address. */
export function refresh(start) {
  for (const [key, entry] of entries) if (key.startsWith(start) && entry.listeners.size) load(key, entry.fetcher)
}

/** Another person may use this browser next. */
export function forgetAll() {
  entries = new Map()
}
