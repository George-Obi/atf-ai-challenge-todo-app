import { useState, type FormEvent, type ReactNode } from 'react'

type Props = {
  label: string
  submitLabel: string
  onSubmit: (value: string) => Promise<unknown>
  initial?: string
  placeholder?: string
  maxLength?: number
  autoFocus?: boolean
  children?: ReactNode
  /** Shows a Cancel button, and Escape cancels too. */
  onCancel?: () => void
}

/** One-line form for adding and renaming. Keeps the text if saving fails. */
export default function TextForm({
  label,
  submitLabel,
  onSubmit,
  initial = '',
  placeholder,
  maxLength,
  autoFocus,
  children,
  onCancel,
}: Props) {
  const [value, setValue] = useState(initial)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (busy) return
    const text = value.trim()
    if (!text) return setError('Type something first.')
    setBusy(true)
    setError(null)
    try {
      await onSubmit(text)
      setValue('')
    } catch (err) {
      setError((err as Error).message)
    }
    setBusy(false)
  }

  return (
    <form onSubmit={submit} onKeyDown={(e) => e.key === 'Escape' && onCancel?.()} className="w-full min-w-0">
      <div className="flex flex-wrap gap-2">
        <input
          aria-label={label}
          aria-invalid={!!error}
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            setError(null)
          }}
          readOnly={busy}
          placeholder={placeholder}
          maxLength={maxLength}
          autoFocus={autoFocus}
          className="h-11 min-w-0 flex-[1_1_140px] border border-border bg-background px-3.5 text-base outline-none transition-colors placeholder:text-muted-foreground focus:border-foreground"
        />
        <button
          type="submit"
          disabled={busy}
          className="h-11 bg-button px-5 text-sm font-bold text-white transition-colors hover:bg-button-hover disabled:opacity-60"
        >
          {submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="h-11 border border-border px-4 text-sm font-bold transition-colors hover:border-foreground"
          >
            Cancel
          </button>
        )}
      </div>
      {children && <fieldset disabled={busy} className="mt-2 min-w-0">{children}</fieldset>}
      {error && (
        <p role="alert" className="mt-2 text-sm text-accent">
          {error}
        </p>
      )}
    </form>
  )
}
