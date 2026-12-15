import { useEffect, useRef, useState } from 'react'

type Props = { name: string; itemCount: number; onConfirm: () => Promise<unknown>; onClose: () => void }

export default function DeleteListDialog({ name, itemCount, onConfirm, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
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
      aria-labelledby="delete-title"
      className="m-auto w-[calc(100%-2rem)] max-w-[420px] rounded-2xl border border-border bg-background p-6 text-foreground backdrop:bg-foreground/50 sm:p-8"
    >
      <h2 id="delete-title" className="text-2xl font-semibold tracking-[-0.03em] wrap-anywhere">
        Delete “{name}”?
      </h2>
      <p className="mt-3 text-muted-foreground">
        {itemCount === 0
          ? 'This can’t be undone.'
          : `Its ${itemCount} ${itemCount === 1 ? 'item' : 'items'} will be deleted too. This can’t be undone.`}
      </p>
      {error && (
        <p role="alert" className="mt-3 text-sm text-primary">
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
          className="h-11 bg-primary px-5 text-sm font-bold text-white transition-colors hover:bg-primary/85 disabled:opacity-60"
        >
          {busy ? 'Deleting…' : 'Delete list'}
        </button>
      </div>
    </dialog>
  )
}
