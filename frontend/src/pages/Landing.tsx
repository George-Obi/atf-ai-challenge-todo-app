import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import DemoList from '../components/DemoList'
import ThemeToggle from '../components/ThemeToggle'
import { Accent, ButtonLink, Logo } from '../components/ui'
import { useTitle } from '../lib/useTitle'

const container = 'mx-auto max-w-7xl px-4 md:px-8'

const facts = [
  { value: 'Saved', label: 'on the server, not just your browser' },
  { value: 'Synced', label: 'across every device you log in on' },
  { value: 'Private', label: 'only you can see your lists' },
]

export default function Landing() {
  useTitle('To-do lists that keep up')
  const { status } = useAuth()
  const authed = status === 'authed'

  return (
    <div className="bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
        <nav aria-label="Main" className={`${container} flex h-[76px] items-center justify-between gap-6`}>
          <Logo />
          <div className="flex items-center gap-3 sm:gap-5">
            <ThemeToggle />
            {authed ? (
              <ButtonLink to="/lists" className="h-10 px-5 text-[13px]">
                My lists
              </ButtonLink>
            ) : (
              <>
                <Link to="/login" className="text-[13px] font-medium text-muted-foreground hover:text-accent">
                  Log in
                </Link>
                <ButtonLink to="/signup" className="h-10 px-5 text-[13px]">
                  Get started
                </ButtonLink>
              </>
            )}
          </div>
        </nav>
      </header>

      <main>
        <section className="bg-muted">
          <div className={`${container} flex flex-col items-center pt-16 pb-20 text-center md:pt-24 md:pb-28`}>
            <h1 className="mx-auto max-w-[920px] text-balance text-[clamp(2.75rem,6.5vw,5.5rem)] font-semibold leading-[1.04] tracking-[-0.065em]">
              Get it done, <span className="whitespace-nowrap"><Accent>one tick</Accent></span> at a time.
            </h1>

            <p className="mx-auto mt-6 max-w-[510px] text-pretty text-base leading-[1.7] tracking-[-0.015em] text-muted-foreground sm:mt-7 sm:text-lg">
              Make lists, add what needs doing, and tick things off. Your lists follow you to every device.
            </p>

            <div className="mt-9 flex w-full flex-col items-center justify-center gap-4 sm:w-auto sm:flex-row sm:gap-6">
              <ButtonLink to="/signup" size="lg" className="w-full sm:w-auto">
                Get started — it’s free
              </ButtonLink>
              <Link to="/login" className="group inline-flex h-12 items-center gap-1 text-sm font-medium hover:text-accent">
                I have an account
                <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">→</span>
              </Link>
            </div>

            <div className="mt-14 w-full max-w-[920px] md:mt-20">
              <DemoList />
            </div>
          </div>
        </section>

        <section className="bg-band text-white">
          <div className={`${container} grid gap-8 py-10 sm:grid-cols-3`}>
            {facts.map((f) => (
              <div key={f.value} className="flex flex-col">
                <span className="text-3xl font-extrabold tracking-[-0.04em] md:text-[2.125rem]">{f.value}</span>
                <span className="text-sm text-white/70">{f.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-muted">
          <div className={`${container} flex flex-col items-center gap-8 py-20 text-center md:py-28`}>
            <h2 className="max-w-3xl text-balance text-[clamp(34px,4.5vw,58px)] font-medium leading-[1.12] tracking-[-0.045em]">
              Good days start with <Accent>a short list.</Accent>
            </h2>
            <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
              <ButtonLink to="/signup" size="lg">
                Create your first list
              </ButtonLink>
              <Link to="/login" className="text-sm font-medium hover:text-accent">
                Log in →
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-band py-12 text-white">
        <div className={`${container} flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between`}>
          <Logo inverted />
          <nav aria-label="Footer" className="flex gap-6 text-sm">
            <Link to="/login" className="text-white/70 transition-colors hover:text-white">
              Log in
            </Link>
            <Link to="/signup" className="text-white/70 transition-colors hover:text-white">
              Sign up
            </Link>
          </nav>
        </div>
        <div className={container}>
          <p className="mt-8 border-t border-white/15 pt-6 text-sm text-white/60">
            Built by The Visionaries for the ATF AI Challenge warm-up.
          </p>
        </div>
      </footer>
    </div>
  )
}
