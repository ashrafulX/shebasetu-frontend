import { useCallback, useEffect, useState } from 'react'
import { api } from './api'

async function loadAll(path) {
  const items = []
  for (let page = 1; ; page++) {
    const data = await api(`${path}${path.includes('?') ? '&' : '?'}page=${page}`)
    items.push(...data.results)
    if (!data.next) return items
  }
}

/**
 * Loads one address and keeps { data, error, loading, stale, reload }.
 * `every` repeats it after that many milliseconds while the page is on screen.
 * `all` collects every page of a list into one array.
 * When a repeat fails, the last data stays and `stale` becomes true.
 */
export function useApi(path, { every, all = false } = {}) {
  const [state, setState] = useState({ path: null, data: null, error: null, stale: false })
  const [turn, setTurn] = useState(0)
  const reload = useCallback(() => setTurn((n) => n + 1), [])

  useEffect(() => {
    let current = true
    const load = all ? loadAll : api
    load(path)
      .then((data) => current && setState({ path, data, error: null, stale: false }))
      .catch(
        (error) =>
          current &&
          setState((s) => (s.path === path && s.data ? { ...s, stale: true } : { path, data: null, error, stale: false })),
      )
    return () => {
      current = false
    }
  }, [path, turn, all])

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

  const ready = state.path === path
  return {
    data: ready ? state.data : null,
    error: ready ? state.error : null,
    stale: ready && state.stale,
    loading: !ready,
    reload,
  }
}
