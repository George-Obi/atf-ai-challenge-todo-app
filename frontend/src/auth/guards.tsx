import { useEffect, useState, type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext'

/** Shown while the saved session is checked, or when the server can't be reached to check it. */
function SessionCheck() {
  const { status, restore } = useAuth()
  const [slow, setSlow] = useState(false)

  useEffect(() => {
    const id = setTimeout(() => setSlow(true), 4000)
    return () => clearTimeout(id)
  }, [])

  if (status === 'unreachable') {
    return (
      <div role="alert" className="flex min-h-svh flex-col items-center justify-center gap-5 bg-muted px-4 text-center">
        <p>Can’t reach the server. You’re still logged in.</p>
        <button type="button" onClick={restore} className="h-11 bg-button px-6 text-sm font-bold text-white hover:bg-button-hover">
          Try again
        </button>
      </div>
    )
  }

  return (
    <div role="status" aria-label="Loading" className="flex min-h-svh flex-col items-center justify-center gap-4 bg-muted px-4 text-center text-muted-foreground">
      <span className="size-8 animate-spin rounded-full border-2 border-border border-t-primary" />
      {slow && 'Waking up the server. This can take up to a minute.'}
    </div>
  )
}

/** Signed-out visitors are sent to /login, then brought back. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { status, loggedOut } = useAuth()
  const location = useLocation()
  if (status === 'loading' || status === 'unreachable') return <SessionCheck />
  if (status === 'guest') {
    // After a deliberate log out, the next person to log in should start fresh.
    return <Navigate to="/login" replace state={loggedOut ? null : { from: location.pathname }} />
  }
  return children
}

/** Logged-in users skip the login and sign-up pages. */
export function GuestOnly({ children }: { children: ReactNode }) {
  const { status } = useAuth()
  const location = useLocation()
  if (status === 'loading' || status === 'unreachable') return <SessionCheck />
  if (status === 'authed') {
    const from = (location.state as { from?: string } | null)?.from
    return <Navigate to={from ?? '/lists'} replace />
  }
  return children
}
