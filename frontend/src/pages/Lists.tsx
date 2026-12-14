import { useAuth } from '../auth/AuthContext'
import { Accent, Logo } from '../components/ui'

/** Signed-in home. List and item screens go here once the API has those endpoints. */
export default function Lists() {
  const { user, logout } = useAuth()

  return (
    <div className="min-h-svh bg-muted">
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-4 px-4 md:px-8">
          <Logo />
          <div className="flex min-w-0 items-center gap-5">
            <span className="hidden truncate text-[13px] text-muted-foreground sm:inline">{user?.email}</span>
            <button
              type="button"
              onClick={logout}
              className="inline-flex h-10 items-center border border-border bg-background px-5 text-[13px] font-bold transition-colors hover:border-foreground"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-12 md:px-8 md:py-16">
        <h1 className="text-[clamp(36px,4.5vw,52px)] font-medium leading-[1.08] tracking-[-0.055em]">
          Your <Accent>lists.</Accent>
        </h1>
        <div className="mt-10 rounded-2xl border border-dashed border-border bg-background p-10 text-center">
          <p className="font-semibold">You’re logged in.</p>
          <p className="mt-2 text-muted-foreground">Lists will show up here once the lists API is live.</p>
        </div>
      </main>
    </div>
  )
}
