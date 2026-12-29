import { API_URL } from '../services'
import { expireAll, forgetAll } from './cache'

const STORAGE_KEY = 'sebasetu.tokens'

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'network', errors = {}, data = null } = {}) {
    super(message)
    this.status = status
    this.code = code
    this.errors = errors
    this.data = data
  }
}

export const tokens = {
  key: STORAGE_KEY,
  get() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY))
    } catch {
      return null
    }
  },
  set(value) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
  },
  clear() {
    localStorage.removeItem(STORAGE_KEY)
    forgetAll()
  },
}

let onSessionEnd = () => {}
export function setSessionEndHandler(handler) {
  onSessionEnd = handler
}

async function send(path, { method = 'GET', body, headers = {}, text: asText = false } = {}, access) {
  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(access ? { Authorization: `JWT ${access}` } : {}),
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError('Cannot reach the server. Check your internet and try again.')
  }
  const text = await response.text()
  if (asText && response.ok) return text
  let data = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    // An HTML error page: the status code below says enough.
  }
  if (response.ok) return data
  throw new ApiError(messageFor(response.status, data), {
    status: response.status,
    code: data?.code || 'error',
    errors: data?.errors || {},
    data,
  })
}

function messageFor(status, data) {
  if (status === 429) return 'Too many tries. Please wait one minute and try again.'
  if (status === 404) return 'We could not find this. Please go back and choose again.'
  if (status >= 500) return 'Something went wrong on our side. Please try again in a moment.'
  // With field errors the server puts the field's code name first; show the plain sentence.
  const first = Object.values(data?.errors || {})[0]
  if (Array.isArray(first) && typeof first[0] === 'string') return first[0]
  return data?.detail || 'Something went wrong. Please try again.'
}

// Every refresh token works once. The lock lets one request, in one tab, renew it;
// the others then find the new pair in storage.
function withLock(task) {
  return navigator.locks ? navigator.locks.request('sebasetu.refresh', task) : task()
}

let refreshing = null
function renew(usedAccess) {
  refreshing ??= withLock(async () => {
    const saved = tokens.get()
    if (!saved) throw new ApiError('Please sign in.', { status: 401, code: 'signed_out' })
    if (saved.access !== usedAccess) return saved.access
    const fresh = await send('/auth/jwt/refresh/', { method: 'POST', body: { refresh: saved.refresh } })
    // Signed out while waiting: do not bring the session back.
    if (tokens.get()?.refresh !== saved.refresh) {
      throw new ApiError('Please sign in.', { status: 401, code: 'signed_out' })
    }
    tokens.set({ access: fresh.access, refresh: fresh.refresh || saved.refresh })
    return fresh.access
  }).finally(() => {
    refreshing = null
  })
  return refreshing
}

/** Calls the API as the signed-in user and renews an expired token once. */
export async function api(path, options) {
  try {
    return await callAsUser(path, options)
  } finally {
    // Also after an error: it often means that somebody else changed something.
    if (options?.method) expireAll()
  }
}

async function callAsUser(path, options) {
  const access = tokens.get()?.access
  try {
    return await send(path, options, access)
  } catch (error) {
    if (error.status !== 401 || !access) throw error
  }
  let fresh
  try {
    fresh = await renew(access)
  } catch (error) {
    if (error.status === 401) endSession()
    throw error
  }
  try {
    return await send(path, options, fresh)
  } catch (error) {
    if (error.status === 401) endSession()
    throw error
  }
}

function endSession() {
  tokens.clear()
  onSessionEnd()
}

/** Calls the API without signing in. */
export const publicApi = (path, options) => send(path, options)

export async function signIn(email, password) {
  try {
    tokens.set(await publicApi('/auth/jwt/create/', { method: 'POST', body: { email, password } }))
    forgetAll()
  } catch (error) {
    if (error.status === 401) error.message = 'Email or password is not correct.'
    throw error
  }
}

export async function signOut() {
  const refresh = tokens.get()?.refresh
  tokens.clear()
  if (!refresh) return
  try {
    await publicApi('/auth/jwt/blacklist/', { method: 'POST', body: { refresh } })
  } catch {
    // Already signed out on this device; the token runs out by itself.
  }
}
