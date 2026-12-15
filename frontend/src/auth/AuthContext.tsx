import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, ApiError, setUnauthorizedHandler, tokenStore } from '../lib/api'

export type User = { id: number; email: string }
type Status = 'loading' | 'authed' | 'guest' | 'unreachable'

type AuthValue = {
  user: User | null
  status: Status
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string) => Promise<void>
  /** True after the user pressed Log out, as opposed to the session expiring. */
  loggedOut: boolean
  logout: () => void
  /** Check the saved session again. */
  restore: () => void
}

const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [status, setStatus] = useState<Status>(() => (tokenStore.get() ? 'loading' : 'guest'))

  const [loggedOut, setLoggedOut] = useState(false)

  const endSession = useCallback(() => {
    tokenStore.clear()
    setUser(null)
    setStatus('guest')
  }, [])

  const logout = useCallback(() => {
    setLoggedOut(true)
    endSession()
  }, [endSession])

  useEffect(() => {
    setUnauthorizedHandler(endSession)
    return () => setUnauthorizedHandler(null)
  }, [endSession])

  // Only a 401 ends the session. If the server is down, keep the token and offer a retry.
  const checkSession = useCallback(
    () =>
      api<User>('/auth/me').then(
        (u) => {
          setUser(u)
          setStatus('authed')
        },
        (err) => {
          if (!(err instanceof ApiError && err.status === 401)) setStatus('unreachable')
        },
      ),
    [],
  )

  const restore = useCallback(() => {
    setStatus('loading')
    void checkSession()
  }, [checkSession])

  // Restore the session on page load.
  useEffect(() => {
    if (tokenStore.get()) void checkSession()
  }, [checkSession])

  const login = useCallback(async (email: string, password: string) => {
    const { access_token } = await api<{ access_token: string }>('/auth/login', {
      method: 'POST',
      body: { email, password },
      auth: false,
    })
    tokenStore.set(access_token)
    const me = await api<User>('/auth/me')
    setUser(me)
    setLoggedOut(false)
    setStatus('authed')
  }, [])

  const register = useCallback(
    async (email: string, password: string) => {
      await api('/auth/register', { method: 'POST', body: { email, password }, auth: false })
      await login(email, password)
    },
    [login],
  )

  const value = useMemo(() => ({ user, status, loggedOut, login, register, logout, restore }), [user, status, loggedOut, login, register, logout, restore])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
