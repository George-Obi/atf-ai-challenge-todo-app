import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { deadlineLabel } from '../lib/dueDates'
import { fetchScheduledItems, type TodoItem, type TodoList, type useLists } from '../lib/useLists'
import ConfirmDialog from './ConfirmDialog'
import ItemForm from './ItemForm'
import TextForm from './TextForm'

type Props = {
  list: TodoList
  items: TodoItem[]
  store: ReturnType<typeof useLists>
  onDeleted: () => void
}

const filters = ['all', 'open', 'done', 'upcoming', 'overdue'] as const
type Filter = typeof filters[number]

const emptyText: Record<Filter, string> = {
  all: 'Nothing here yet. Add your first item above.',
  open: 'Nothing open. You’re all caught up.',
  done: 'Nothing done yet.',
  upcoming: 'No upcoming items.',
  overdue: 'No overdue items.',
}

const textButton = 'h-10 px-2 text-[13px] font-medium text-muted-foreground transition-colors hover:text-accent'

export default function ListDetail({ list, items, store, onDeleted }: Props) {
  const [renaming, setRenaming] = useState(false)
  const [renamed, setRenamed] = useState(false)
  const [confirming, setConfirming] = useState<'list' | 'done' | null>(null)
  const [filter, setFilter] = useState<Filter>('all')
  const [date, setDate] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [queryResult, setQueryResult] = useState<{ key: string; ids: number[] } | { key: string; error: string }>()
  const [queryAttempt, setQueryAttempt] = useState(0)
  const [now, setNow] = useState(Date.now)

  const upcoming = filter === 'upcoming' && !date
  const queryKey = date || (upcoming ? 'upcoming' : '')
  const currentResult = queryKey && queryResult?.key === queryKey ? queryResult : undefined

  useEffect(() => {
    if (!queryKey) return
    let current = true
    void fetchScheduledItems(list.id, upcoming ? { upcoming: true } : { date }).then(
      (result) => {
        if (current) setQueryResult({ key: queryKey, ids: result.map((item) => item.id) })
      },
      (err: Error) => {
        if (current) setQueryResult({ key: queryKey, error: err.message })
      },
    )
    return () => { current = false }
  }, [date, items, list.id, queryAttempt, queryKey, upcoming])

  useEffect(() => {
    if (!items.some((item) => item.due_date && !item.is_done)) return
    const timer = window.setInterval(() => setNow(Date.now()), 15000)
    return () => window.clearInterval(timer)
  }, [items])

  const open = items.filter((i) => !i.is_done)
  const done = items.filter((i) => i.is_done)
  const overdue = (item: TodoItem) => !item.is_done && !!item.due_date && (item.is_overdue || Date.parse(item.due_date) < now)
  const ordered = [...open, ...done]
  let shown: TodoItem[]
  if (currentResult && 'ids' in currentResult) {
    if (upcoming) {
      const openById = new Map(open.map((item) => [item.id, item]))
      shown = currentResult.ids.flatMap((id) => {
        const item = openById.get(id)
        return item?.due_date && !overdue(item) ? [item] : []
      })
    } else {
      const matching = new Set(currentResult.ids)
      shown = ordered.filter((item) => matching.has(item.id))
    }
  } else {
    shown = { all: ordered, open, done, upcoming: [], overdue: open.filter(overdue) }[filter]
  }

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
        <ItemForm
          onSubmit={async (text, dueDate) => {
            await store.addItem(list.id, text, dueDate)
            if (filter === 'done') setFilter('all')
          }}
        />
      </div>

      {error && (
        <p role="alert" className="mt-4 border-l-2 border-primary bg-primary/5 px-4 py-3 text-sm">
          {error}
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <div role="group" aria-label="Show items" className="flex flex-wrap gap-1">
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={!date && filter === f}
              onClick={() => {
                if (!date && f === filter) return
                setFilter(f)
                setDate('')
                setQueryResult(undefined)
              }}
              className={`h-10 rounded-full border px-3 text-[13px] font-semibold capitalize transition-colors sm:px-4 ${
                !date && filter === f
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

      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
        <label className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted-foreground">
          Filter by due date (WAT)
          <input
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value)
              setFilter('all')
              setQueryResult(undefined)
            }}
            className="h-10 min-w-0 max-w-full border border-border bg-background px-3 text-foreground"
          />
        </label>
        {date && <button type="button" onClick={() => {
          setDate('')
          setQueryResult(undefined)
        }} className={textButton}>Clear date</button>}
      </div>

      {queryKey && !currentResult ? (
        <p role="status" className="py-12 text-center text-muted-foreground">Loading items…</p>
      ) : currentResult && 'error' in currentResult ? (
        <div className="py-8 text-center">
          <p role="alert" className="text-accent">{currentResult.error}</p>
          <button
            type="button"
            className={textButton}
            onClick={() => {
              setQueryResult(undefined)
              setQueryAttempt((attempt) => attempt + 1)
            }}
          >
            Try again
          </button>
        </div>
      ) : shown.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">{date ? 'No items due on this date.' : emptyText[filter]}</p>
      ) : (
        <ul className="mt-4">
          {shown.map((item) => (
            <ItemRow
              key={item.id}
              item={item}
              overdue={overdue(item)}
              onToggle={() => {
                run(store.toggleItem(item))
                keepFocus(`item-${item.id}`)
              }}
              onEdit={(text, dueDate) => store.editItem(item, text, dueDate)}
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
  overdue: boolean
  onToggle: () => void
  onEdit: (text: string, dueDate?: string | null) => Promise<unknown>
  onDelete: () => void
}

function ItemRow({ item, overdue, onToggle, onEdit, onDelete }: RowProps) {
  const [editing, setEditing] = useState(false)
  const [edited, setEdited] = useState(false)

  const stopEditing = () => {
    setEditing(false)
    setEdited(true)
  }

  if (editing) {
    return (
      <li className="border-b border-border py-2 last:border-b-0">
        <ItemForm
          item={item}
          onCancel={stopEditing}
          onSubmit={async (text, dueDate) => {
            await onEdit(text, dueDate)
            stopEditing()
          }}
        />
      </li>
    )
  }

  return (
    <li className="flex flex-wrap items-start gap-x-2 border-b border-border py-1.5 last:border-b-0">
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
      {item.due_date && (
        <p className="mb-2 flex w-full flex-wrap items-baseline gap-x-2 pl-[34px] text-[13px] text-muted-foreground">
          Due <time dateTime={item.due_date}>{deadlineLabel(item.due_date)}</time>
          {overdue && <span className="font-semibold text-accent">Overdue</span>}
        </p>
      )}
    </li>
  )
}
