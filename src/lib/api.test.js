import { beforeEach, expect, test, vi } from 'vitest'

const store = new Map()
vi.stubGlobal('localStorage', {
  getItem: (k) => store.get(k) ?? null,
  setItem: (k, v) => store.set(k, v),
  removeItem: (k) => store.delete(k),
})
const { api, setSessionEndHandler, signIn, signOut, tokens } = await import('./api')

const reply = (status, body) => new Response(body === undefined ? null : JSON.stringify(body), { status })
let ended
beforeEach(() => {
  store.clear()
  ended = vi.fn()
  setSessionEndHandler(ended)
})

/** A server where only "new" is a valid access token and each refresh token works once. */
function server() {
  const used = new Set()
  const fetch = vi.fn(async (url, { headers, body }) => {
    if (url.endsWith('/auth/jwt/refresh/')) {
      const { refresh } = JSON.parse(body)
      if (refresh !== 'r1' || used.has(refresh)) return reply(401, { detail: 'Token is blacklisted' })
      used.add(refresh)
      return reply(200, { access: 'new', refresh: 'r2' })
    }
    return headers.Authorization === 'JWT new' ? reply(200, { ok: true }) : reply(401, { detail: 'expired' })
  })
  vi.stubGlobal('fetch', fetch)
  return fetch
}

test('many requests with an expired token renew it only once', async () => {
  const fetch = server()
  tokens.set({ access: 'old', refresh: 'r1' })
  expect(await Promise.all([api('/a/'), api('/b/'), api('/c/')])).toEqual([{ ok: true }, { ok: true }, { ok: true }])
  expect(fetch.mock.calls.filter(([url]) => url.includes('refresh'))).toHaveLength(1)
  expect(tokens.get()).toEqual({ access: 'new', refresh: 'r2' })
  expect(ended).not.toHaveBeenCalled()
})

test('a refused refresh token ends the session', async () => {
  server()
  tokens.set({ access: 'old', refresh: 'stolen' })
  await expect(api('/a/')).rejects.toMatchObject({ status: 401 })
  expect(tokens.get()).toBeNull()
  expect(ended).toHaveBeenCalled()
})

test('a lost connection does not sign anybody out', async () => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
  tokens.set({ access: 'old', refresh: 'r1' })
  await expect(api('/a/')).rejects.toMatchObject({ status: 0 })
  expect(tokens.get()).not.toBeNull()
  expect(ended).not.toHaveBeenCalled()
})

test('wrong password gives a clear message and stores nothing', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => reply(401, { detail: 'No active account found' })))
  await expect(signIn('a@b.com', 'x')).rejects.toThrow('Email or password is not correct.')
  expect(tokens.get()).toBeNull()
})

test('signing out clears this device and cancels the refresh token on the server', async () => {
  const fetch = vi.fn(async () => reply(200, {}))
  vi.stubGlobal('fetch', fetch)
  tokens.set({ access: 'a', refresh: 'r1' })
  await signOut()
  expect(tokens.get()).toBeNull()
  expect(fetch.mock.calls[0][0]).toContain('/auth/jwt/blacklist/')
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ refresh: 'r1' })
})
