import { useState } from 'react'

type Item = { id: number; text: string; done: boolean }

const lists = [
  { name: 'This week', open: 3 },
  { name: 'Groceries', open: 5 },
  { name: 'Team demo', open: 2 },
]

const initial: Item[] = [
  { id: 1, text: 'Push the sign-up page', done: false },
  { id: 2, text: 'Write the README', done: false },
  { id: 3, text: 'Create the test account', done: false },
  { id: 4, text: 'Pick a hosting plan', done: true },
]

/** Interactive preview of the app on the landing page. Local state only. */
export default function DemoList() {
  const [items, setItems] = useState(initial)
  const open = items.filter((i) => !i.done).length
  const sorted = [...items].sort((a, b) => Number(a.done) - Number(b.done))

  const toggle = (id: number) =>
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, done: !i.done } : i)))

  return (
    <div className="overflow-hidden rounded-[28px] border border-border bg-card text-left shadow-[0_30px_80px_-40px_rgba(12,10,9,0.35)]">
      <div className="flex items-center gap-2 border-b border-border bg-muted px-5 py-3">
        <span className="size-2.5 rounded-full bg-border" />
        <span className="size-2.5 rounded-full bg-border" />
        <span className="size-2.5 rounded-full bg-border" />
        <span className="ml-3 font-mono text-xs text-muted-foreground">tickd.app/lists</span>
      </div>

      <div className="grid md:grid-cols-[220px_1fr]">
        <aside className="hidden border-r border-border p-4 md:block" aria-hidden="true">
          <p className="px-3 pb-3 font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
            Your lists
          </p>
          <ul className="flex flex-col gap-1">
            {lists.map((l, idx) => (
              <li
                key={l.name}
                className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm ${
                  idx === 0 ? 'bg-muted font-semibold' : 'text-muted-foreground'
                }`}
              >
                {l.name}
                <span className="font-mono text-xs">{idx === 0 ? open : l.open}</span>
              </li>
            ))}
          </ul>
        </aside>

        <div className="p-5 sm:p-7">
          <div className="mb-5 flex items-baseline justify-between gap-4">
            <h3 className="text-xl font-semibold tracking-[-0.03em] sm:text-2xl">This week</h3>
            <span className="rounded-full border border-primary/30 px-3 py-1 text-xs font-semibold text-primary" aria-live="polite">
              {open} open
            </span>
          </div>

          <ul className="flex flex-col">
            {sorted.map((item) => (
              <li key={item.id} className="border-b border-border last:border-b-0">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={item.done}
                  onClick={() => toggle(item.id)}
                  className="group flex w-full items-center gap-3.5 py-3.5 text-left"
                >
                  <span
                    className={`grid size-5 shrink-0 place-items-center rounded-md border transition-colors ${
                      item.done ? 'border-primary bg-primary' : 'border-muted-foreground/50 group-hover:border-primary'
                    }`}
                  >
                    {item.done && (
                      <svg viewBox="0 0 16 16" className="size-3" aria-hidden="true">
                        <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </span>
                  <span
                    className={`text-[15px] transition-colors ${
                      item.done ? 'text-muted-foreground line-through' : 'text-foreground'
                    }`}
                  >
                    {item.text}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <p className="mt-5 text-xs text-muted-foreground">Try it: tap an item to tick it off.</p>
        </div>
      </div>
    </div>
  )
}
