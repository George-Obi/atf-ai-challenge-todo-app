import { useLayoutEffect, useRef, useState } from 'react'

type Props = {
  title: string
  body: string
  confirmLabel: string
  onConfirm: () => Promise<unknown>
  onClose: () => void
}

export default function ConfirmDialog({ title, body, confirmLabel, onConfirm, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Layout effect, so closing hands focus back before the dialog leaves the page.
  useLayoutEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  async function confirm() {
    setBusy(true)
    setError(null)
    try {
      await onConfirm()
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        if (!busy) onClose()
      }}
      aria-labelledby="confirm-title"
      aria-describedby="confirm-body"
      className="m-auto w-[calc(100%-2rem)] max-w-[420px] rounded-2xl border border-border bg-background p-6 text-foreground backdrop:bg-black/60 sm:p-8"
    >
      <h2 id="confirm-title" className="text-2xl font-semibold tracking-[-0.03em] wrap-anywhere">
        {title}
      </h2>
      <p id="confirm-body" className="mt-3 text-muted-foreground">
        {body}
      </p>
      {error && (
        <p role="alert" className="mt-3 text-sm text-accent">
          {error}
        </p>
      )}
      <div className="mt-7 flex justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          disabled={busy}
          className="h-11 border border-border px-5 text-sm font-bold transition-colors hover:border-foreground"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={confirm}
          disabled={busy}
          className="h-11 bg-button px-5 text-sm font-bold text-white transition-colors hover:bg-button-hover disabled:opacity-60"
        >
          {busy ? 'Deleting…' : confirmLabel}
        </button>
      </div>
    </dialog>
  )
}
