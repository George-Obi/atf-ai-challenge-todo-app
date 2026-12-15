import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { TodoItem, TodoList, useLists } from '../lib/useLists'
import DeleteListDialog from './DeleteListDialog'
import TextForm from './TextForm'

type Props = {
  list: TodoList
  items: TodoItem[]
  store: ReturnType<typeof useLists>
  onDeleted: () => void
}

const textButton = 'h-10 px-2 text-[13px] font-medium text-muted-foreground transition-colors hover:text-primary'

export default function ListDetail({ list, items, store, onDeleted }: Props) {
  const [renaming, setRenaming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const open = items.filter((i) => !i.is_done)
  const sorted = [...open, ...items.filter((i) => i.is_done)]

  const run = (action: Promise<unknown>) => {
    setError(null)
    action.catch((err: Error) => setError(err.message))
  }

  return (
    <section aria-label={list.name} className="rounded-2xl border border-border bg-background p-5 sm:p-8">
      <Link to="/lists" className="mb-3 inline-flex h-10 items-center text-[13px] font-medium text-muted-foreground hover:text-primary md:hidden">
        ← All lists
      </Link>

      {renaming ? (
        <TextForm
          label="List name"
          submitLabel="Save"
          initial={list.name}
          maxLength={100}
          autoFocus
          onCancel={() => setRenaming(false)}
          onSubmit={async (name) => {
            await store.renameList(list.id, name)
            setRenaming(false)
          }}
        />
      ) : (
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
          <div className="min-w-0">
            <h2 className="text-[28px] font-medium leading-[1.15] tracking-[-0.045em] wrap-anywhere sm:text-4xl">
              {list.name}
            </h2>
            <p aria-live="polite" className="mt-2 text-sm font-semibold text-primary">
              {open.length} open
            </p>
          </div>
          <div className="-mx-2 flex">
            <button type="button" onClick={() => setRenaming(true)} className={textButton}>
              Rename
            </button>
            <button type="button" onClick={() => setDeleting(true)} className={textButton}>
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
          onSubmit={(text) => store.addItem(list.id, text)}
        />
      </div>

      {error && (
        <p role="alert" className="mt-4 border-l-2 border-primary bg-primary/5 px-4 py-3 text-sm">
          {error}
        </p>
      )}

      {sorted.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">Nothing here yet. Add your first item above.</p>
      ) : (
        <ul className="mt-4">
          {sorted.map((item) => (
            <ItemRow
              key={item.id}
              item={item}
              onToggle={() => run(store.toggleItem(item))}
              onEdit={(text) => store.editItem(item, text)}
              onDelete={() => run(store.deleteItem(item))}
            />
          ))}
        </ul>
      )}

      {deleting && (
        <DeleteListDialog
          name={list.name}
          itemCount={items.length}
          onClose={() => setDeleting(false)}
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

  if (editing) {
    return (
      <li className="border-b border-border py-2 last:border-b-0">
        <TextForm
          label="Item text"
          submitLabel="Save"
          initial={item.text}
          autoFocus
          onCancel={() => setEditing(false)}
          onSubmit={async (text) => {
            await onEdit(text)
            setEditing(false)
          }}
        />
      </li>
    )
  }

  return (
    <li className="flex items-start gap-2 border-b border-border py-1.5 last:border-b-0">
      <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3.5 py-2">
        <input
          type="checkbox"
          checked={item.is_done}
          onChange={onToggle}
          className="mt-0.5 size-5 shrink-0 cursor-pointer accent-primary"
        />
        <span className={`min-w-0 wrap-anywhere ${item.is_done ? 'text-muted-foreground line-through' : ''}`}>
          {item.text}
        </span>
      </label>
      <button type="button" onClick={() => setEditing(true)} aria-label={`Edit ${item.text}`} className={textButton}>
        Edit
      </button>
      <button type="button" onClick={onDelete} aria-label={`Delete ${item.text}`} className={textButton}>
        Delete
      </button>
    </li>
  )
}
