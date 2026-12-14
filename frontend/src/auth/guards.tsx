import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext'

function FullPageSpinner() {
  return (
    <div className="grid min-h-svh place-items-center bg-muted" role="status" aria-label="Loading">
      <span className="size-8 animate-spin rounded-full border-2 border-border border-t-primary" />
    </div>
  )
}

/** Signed-out visitors are sent to /login, then brought back. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { status } = useAuth()
  const location = useLocation()
  if (status === 'loading') return <FullPageSpinner />
  if (status === 'guest') return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return children
}

/** Logged-in users skip the login and sign-up pages. */
export function GuestOnly({ children }: { children: ReactNode }) {
  const { status } = useAuth()
  if (status === 'loading') return <FullPageSpinner />
  if (status === 'authed') return <Navigate to="/lists" replace />
  return children
}
