import { useCallback, useEffect, useMemo, useSyncExternalStore } from 'react'
import { api } from './api'
import { isFresh, load, put, read, subscribe } from './cache'

/** For lists that change a few times a year: branches, tests. */
export const RARELY_CHANGES = 5 * 60 * 1000

async function loadAll(path) {
  const items = []
  for (let page = 1; ; page++) {
    const data = await api(`${path}${path.includes('?') ? '&' : '?'}page=${page}`)
    items.push(...data.results)
    if (!data.next) return items
  }
}

// A row in these lists is the same as the answer for that one item, so opening the item needs no new request.
const FULL_ROWS = ['/doctors/', '/appointments/', '/tests/', '/invoices/', '/test-items/']

const keyOf = (path, all) => (all ? `${path}#all` : path)

async function ask(key, path, all) {
  const answer = await load(key, () => (all ? loadAll(path) : api(path)))
  const { data, at, stale } = read(key)
  const list = path.split('?')[0]
  if (FULL_ROWS.includes(list) && !stale) (all ? data : data?.results)?.forEach((row) => put(`${list}${row.id}/`, row, at))
  return answer
}

export const hasAnswer = (need) => Boolean(read(keyOf(need.path ?? need, need.all)).data)

/** Loads an address before it is needed. `need` is a path or { path, all, maxAge, then }; `then` names what to load after it. */
export async function prefetch(need) {
  const { path, all = false, maxAge = 30000, then } = typeof need === 'string' ? { path: need } : need
  const key = keyOf(path, all)
  if (!isFresh(key, maxAge)) await ask(key, path, all)
  const { data } = read(key)
  const next = then && data && then(data)
  if (next) await prefetch(next)
}

/**
 * Loads one address and keeps { data, error, loading, stale, reload }.
 * `every` repeats it after that many milliseconds while the page is on screen.
 * `all` collects every page of a list into one array.
 * `maxAge` is how long an earlier answer is used without asking again.
 * `keep` shows an older answer while the new one is loading. For lists, not for pages where people edit.
 */
export function useApi(path, { every, all = false, maxAge = 30000, keep = false } = {}) {
  const key = keyOf(path, all)
  const state = useSyncExternalStore(
    useCallback((listener) => subscribe(key, listener), [key]),
    () => read(key),
  )
  const reload = useCallback(() => ask(key, path, all), [key, path, all])
  const openedAt = useMemo(() => ({ key, time: Date.now() }), [key]).time

  useEffect(() => {
    if (every || !isFresh(key, maxAge)) reload()
  }, [key, every, maxAge, reload])

  useEffect(() => {
    if (!every) return
    const check = () => document.hidden || reload()
    const timer = setInterval(check, every)
    document.addEventListener('visibilitychange', check)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
    }
  }, [every, reload])

  const usable = state.at >= openedAt - maxAge || (keep && state.data)
  const { data, error, stale } = state
  return usable ? { data, error, stale, loading: !data && !error, reload } : { data: null, error: null, stale: false, loading: true, reload }
}
