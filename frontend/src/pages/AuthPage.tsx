import { useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import ThemeToggle from '../components/ThemeToggle'
import { Accent, Logo } from '../components/ui'
import { ApiError } from '../lib/api'
import { useTitle } from '../lib/useTitle'

type Mode = 'login' | 'signup'
type FieldErrors = { email?: string; password?: string }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const copy = {
  login: {
    title: <>Welcome <Accent>back.</Accent></>,
    sub: 'Log in to see your lists.',
    button: 'Log in',
    busy: 'Logging in…',
    switchText: 'New here?',
    switchLink: 'Create an account',
    switchTo: '/signup',
  },
  signup: {
    title: <>Start your <Accent>first list.</Accent></>,
    sub: 'Create an account with your email and a password.',
    button: 'Create account',
    busy: 'Creating account…',
    switchText: 'Already have an account?',
    switchLink: 'Log in',
    switchTo: '/login',
  },
}

function validate(mode: Mode, email: string, password: string): FieldErrors {
  const errors: FieldErrors = {}
  if (!email.trim()) errors.email = 'Enter your email.'
  else if (!EMAIL_RE.test(email.trim())) errors.email = 'Enter a valid email address.'
  if (!password) errors.password = 'Enter your password.'
  else if (mode === 'signup' && password.length < 8) errors.password = 'Use at least 8 characters.'
  else if (password.length > 128) errors.password = 'Use 128 characters or fewer.'
  return errors
}

function serverMessage(mode: Mode, err: unknown) {
  if (!(err instanceof ApiError)) return 'Something went wrong. Please try again.'
  if (mode === 'login' && err.status === 401) return 'Wrong email or password.'
  if (mode === 'signup' && err.status === 409) return 'duplicate'
  return err.message
}

export default function AuthPage({ mode }: { mode: Mode }) {
  const { login, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const t = copy[mode]
  useTitle(t.button)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [slow, setSlow] = useState(false)

  // The free backend sleeps when idle; tell people why the first request is slow.
  useEffect(() => {
    if (!busy) return
    const id = setTimeout(() => setSlow(true), 4000)
    return () => clearTimeout(id)
  }, [busy])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setFormError(null)
    const errors = validate(mode, email, password)
    setFieldErrors(errors)
    if (Object.keys(errors).length) {
      document.getElementById(errors.email ? 'email' : 'password')?.focus()
      return
    }

    setBusy(true)
    try {
      const cleanEmail = email.trim().toLowerCase()
      if (mode === 'login') await login(cleanEmail, password)
      else await register(cleanEmail, password)
      const from = (location.state as { from?: string } | null)?.from
      navigate(from && from !== '/login' ? from : '/lists', { replace: true })
    } catch (err) {
      setFormError(serverMessage(mode, err))
      setBusy(false)
      setSlow(false)
    }
  }

  const inputClass = (hasError?: string) =>
    `h-12 w-full border bg-background px-4 text-base outline-none transition-colors placeholder:text-muted-foreground focus:border-foreground ${
      hasError ? 'border-primary' : 'border-border'
    }`

  return (
    <div className="flex min-h-svh flex-col bg-muted">
      <header className="mx-auto flex h-[76px] w-full max-w-7xl items-center justify-between px-4 md:px-8">
        <Logo />
        <ThemeToggle />
      </header>

      <main className="flex flex-1 items-start justify-center px-4 pt-6 pb-16 sm:items-center sm:pt-0">
        <div className="w-full max-w-[440px] rounded-2xl border border-border bg-background p-6 sm:p-10">
          <h1 className="text-[clamp(32px,6vw,42px)] font-medium leading-[1.08] tracking-[-0.05em]">{t.title}</h1>
          <p className="mt-3 text-muted-foreground">{t.sub}</p>

          {formError && (
            <div role="alert" className="mt-6 border-l-2 border-primary bg-primary/5 px-4 py-3 text-sm">
              {formError === 'duplicate' ? (
                <>
                  An account with this email already exists.{' '}
                  <Link to="/login" className="font-semibold text-accent hover:underline">
                    Log in instead
                  </Link>
                </>
              ) : (
                formError
              )}
            </div>
          )}

          <form onSubmit={onSubmit} noValidate className="mt-7 flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label htmlFor="email" className="text-sm font-semibold">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={!!fieldErrors.email}
                aria-describedby={fieldErrors.email ? 'email-error' : undefined}
                className={inputClass(fieldErrors.email)}
              />
              {fieldErrors.email && (
                <p id="email-error" className="text-sm text-accent">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between">
                <label htmlFor="password" className="text-sm font-semibold">
                  Password
                </label>
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((s) => !s)}
                  className="-my-2 px-1 py-2 text-xs font-medium text-muted-foreground hover:text-accent"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={!!fieldErrors.password}
                aria-describedby={fieldErrors.password ? 'password-error' : mode === 'signup' ? 'password-hint' : undefined}
                className={inputClass(fieldErrors.password)}
              />
              {fieldErrors.password ? (
                <p id="password-error" className="text-sm text-accent">
                  {fieldErrors.password}
                </p>
              ) : (
                mode === 'signup' && (
                  <p id="password-hint" className="text-sm text-muted-foreground">
                    At least 8 characters.
                  </p>
                )
              )}
            </div>

            <button
              type="submit"
              disabled={busy}
              className="mt-2 inline-flex h-12 items-center justify-center gap-2 bg-button font-bold text-white transition-colors hover:bg-button-hover disabled:opacity-60"
            >
              {busy && <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
              {busy ? t.busy : t.button}
            </button>

            {slow && (
              <p role="status" className="text-center text-sm text-muted-foreground">
                Waking up the server. This can take up to a minute the first time.
              </p>
            )}
          </form>

          <p className="mt-8 border-t border-border pt-6 text-sm text-muted-foreground">
            {t.switchText}{' '}
            <Link to={t.switchTo} className="font-semibold text-accent hover:underline">
              {t.switchLink}
            </Link>
          </p>
        </div>
      </main>
    </div>
  )
}
