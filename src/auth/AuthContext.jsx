import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { forgetAll } from '../lib/cache'
import { api, publicApi, setSessionEndHandler, signIn, signOut, tokens } from '../lib/api'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

// status: loading | in | out | offline.  ended: null | 'expired' | 'left'
const START = { status: 'loading', user: null, ended: null }

export function AuthProvider({ children }) {
  const [session, setSession] = useState(START)

  const load = useCallback(async () => {
    if (!tokens.get()) {
      setSession((s) => ({ ...s, status: 'out', user: null }))
      return
    }
    try {
      const user = await api('/auth/users/me/')
      setSession({ status: 'in', user, ended: null })
    } catch (error) {
      if (error.status !== 401) setSession({ status: 'offline', user: null, ended: null })
    }
  }, [])

  useEffect(() => {
    setSessionEndHandler(() => setSession({ status: 'out', user: null, ended: 'expired' }))
    load()
    // Signing in or out in another tab applies here too.
    const onStorage = (event) => {
      if (event.key !== tokens.key && event.key !== null) return
      if (!tokens.get() || !event.oldValue) forgetAll()
      if (!tokens.get()) setSession({ status: 'out', user: null, ended: 'left' })
      else if (!event.oldValue) load()
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [load])

  const value = useMemo(
    () => ({
      ...session,
      retry() {
        setSession(START)
        load()
      },
      async login(email, password) {
        await signIn(email, password)
        const user = await api('/auth/users/me/')
        setSession({ status: 'in', user, ended: null })
      },
      async register(form) {
        await publicApi('/auth/users/', { method: 'POST', body: form })
      },
      async logout() {
        setSession({ status: 'out', user: null, ended: 'left' })
        await signOut()
      },
      setUser(user) {
        setSession((s) => ({ ...s, user }))
      },
    }),
    [session, load],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
