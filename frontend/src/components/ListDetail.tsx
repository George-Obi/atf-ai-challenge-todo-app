import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import type { TodoItem, TodoList, useLists } from '../lib/useLists'
import ConfirmDialog from './ConfirmDialog'
import TextForm from './TextForm'

type Props = {
  list: TodoList
  items: TodoItem[]
  store: ReturnType<typeof useLists>
  onDeleted: () => void
}

type Filter = 'all' | 'open' | 'done'

const emptyText: Record<Filter, string> = {
  all: 'Nothing here yet. Add your first item above.',
  open: 'Nothing open. You’re all caught up.',
  done: 'Nothing done yet.',
}

const textButton = 'h-10 px-2 text-[13px] font-medium text-muted-foreground transition-colors hover:text-accent'

export default function ListDetail({ list, items, store, onDeleted }: Props) {
  const [renaming, setRenaming] = useState(false)
  const [renamed, setRenamed] = useState(false)
  const [confirming, setConfirming] = useState<'list' | 'done' | null>(null)
  const [filter, setFilter] = useState<Filter>('all')
  const [error, setError] = useState<string | null>(null)

  const open = items.filter((i) => !i.is_done)
  const done = items.filter((i) => i.is_done)
  const shown = { all: [...open, ...done], open, done }[filter]

  const heading = useRef<HTMLHeadingElement>(null)
  const location = useLocation()
  const cameFromLink = useRef(location.key !== 'default')

  // Opening a list moves focus to its name, so keyboard and screen reader users land in the right place.
  useEffect(() => {
    if (cameFromLink.current) heading.current?.focus({ preventScroll: true })
  }, [])

  /** If the focused control moved or went away, put focus somewhere sensible. */
  const keepFocus = (id?: string) =>
    requestAnimationFrame(() => {
      if (document.activeElement !== document.body) return
      const target = (id && document.getElementById(id)) || heading.current
      target?.focus({ preventScroll: true })
    })

  const stopRenaming = () => {
    setRenaming(false)
    setRenamed(true)
  }

  const run = (action: Promise<unknown>) => {
    setError(null)
    action.catch((err: Error) => setError(err.message))
  }

  return (
    <section aria-label={list.name} className="rounded-2xl border border-border bg-background p-5 sm:p-8">
      <Link to="/lists" className="mb-3 inline-flex h-10 items-center text-[13px] font-medium text-muted-foreground hover:text-accent md:hidden">
        ← All lists
      </Link>

      {renaming ? (
        <TextForm
          label="List name"
          submitLabel="Save"
          initial={list.name}
          maxLength={100}
          autoFocus
          onCancel={stopRenaming}
          onSubmit={async (name) => {
            await store.renameList(list.id, name)
            stopRenaming()
          }}
        />
      ) : (
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
          <div className="min-w-0">
            <h2
              ref={heading}
              tabIndex={-1}
              className="outline-none text-[28px] font-medium leading-[1.15] tracking-[-0.045em] wrap-anywhere sm:text-4xl"
            >
              {list.name}
            </h2>
            <p aria-live="polite" className="mt-2 text-sm font-semibold text-accent">
              {open.length} open
            </p>
          </div>
          <div className="-mx-2 flex">
            <button type="button" autoFocus={renamed} onClick={() => setRenaming(true)} className={textButton}>
              Rename
            </button>
            <button type="button" onClick={() => setConfirming('list')} className={textButton}>
              Delete list
            </button>
          </div>
        </div>
      )}

      <div className="mt-6">
        <TextForm
          label="New item"
          submitLabel="Add"
          placeholder="Add an item"
          onSubmit={async (text) => {
            await store.addItem(list.id, text)
            if (filter === 'done') setFilter('all')
          }}
        />
      </div>

      {error && (
        <p role="alert" className="mt-4 border-l-2 border-primary bg-primary/5 px-4 py-3 text-sm">
          {error}
        </p>
      )}

      {items.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <div role="group" aria-label="Show items" className="flex gap-1">
            {(['all', 'open', 'done'] as const).map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className={`h-10 rounded-full border px-4 text-[13px] font-semibold capitalize transition-colors ${
                  filter === f
                    ? 'border-foreground bg-foreground text-background'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          {done.length > 0 && (
            <button type="button" onClick={() => setConfirming('done')} className={`-mx-2 ${textButton}`}>
              Clear completed
            </button>
          )}
        </div>
      )}

      {shown.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">{emptyText[filter]}</p>
      ) : (
        <ul className="mt-4">
          {shown.map((item) => (
            <ItemRow
              key={item.id}
              item={item}
              onToggle={() => {
                run(store.toggleItem(item))
                keepFocus(`item-${item.id}`)
              }}
              onEdit={(text) => store.editItem(item, text)}
              onDelete={() => run(store.deleteItem(item).then(() => void keepFocus()))}
            />
          ))}
        </ul>
      )}

      {confirming === 'done' && (
        <ConfirmDialog
          title="Clear completed items?"
          body={`${done.length} done ${done.length === 1 ? 'item' : 'items'} will be deleted. This can’t be undone.`}
          confirmLabel="Clear completed"
          onClose={() => setConfirming(null)}
          onConfirm={async () => {
            await store.clearDone(list.id)
            setConfirming(null)
            keepFocus()
          }}
        />
      )}

      {confirming === 'list' && (
        <ConfirmDialog
          title={`Delete “${list.name}”?`}
          body={
            items.length === 0
              ? 'This can’t be undone.'
              : `Its ${items.length} ${items.length === 1 ? 'item' : 'items'} will be deleted too. This can’t be undone.`
          }
          confirmLabel="Delete list"
          onClose={() => setConfirming(null)}
          onConfirm={async () => {
            await store.deleteList(list.id)
            onDeleted()
          }}
        />
      )}
    </section>
  )
}

type RowProps = {
  item: TodoItem
  onToggle: () => void
  onEdit: (text: string) => Promise<unknown>
  onDelete: () => void
}

function ItemRow({ item, onToggle, onEdit, onDelete }: RowProps) {
  const [editing, setEditing] = useState(false)
  const [edited, setEdited] = useState(false)

  const stopEditing = () => {
    setEditing(false)
    setEdited(true)
  }

  if (editing) {
    return (
      <li className="border-b border-border py-2 last:border-b-0">
        <TextForm
          label="Item text"
          submitLabel="Save"
          initial={item.text}
          autoFocus
          onCancel={stopEditing}
          onSubmit={async (text) => {
            await onEdit(text)
            stopEditing()
          }}
        />
      </li>
    )
  }

  return (
    <li className="flex items-start gap-2 border-b border-border py-1.5 last:border-b-0">
      <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3.5 py-2">
        <input
          id={`item-${item.id}`}
          type="checkbox"
          checked={item.is_done}
          onChange={onToggle}
          className="mt-0.5 size-5 shrink-0 cursor-pointer accent-primary"
        />
        <span className={`min-w-0 wrap-anywhere ${item.is_done ? 'text-muted-foreground line-through' : ''}`}>
          {item.text}
        </span>
      </label>
      <button type="button" autoFocus={edited} onClick={() => setEditing(true)} aria-label={`Edit ${item.text}`} className={textButton}>
        Edit
      </button>
      <button type="button" onClick={onDelete} aria-label={`Delete ${item.text}`} className={textButton}>
        Delete
      </button>
    </li>
  )
}
