import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import ListDetail from '../components/ListDetail'
import TextForm from '../components/TextForm'
import ThemeToggle from '../components/ThemeToggle'
import { Accent, Logo } from '../components/ui'
import { useLists } from '../lib/useLists'
import { useTitle } from '../lib/useTitle'

/** Phones show the index at /lists and one list at /lists/:id. Wider screens show both side by side. */
export default function Lists() {
  const { user, logout } = useAuth()
  const { listId } = useParams()
  const navigate = useNavigate()
  const store = useLists()
  const { data, loadError } = store

  const active = listId ? data?.lists.find((l) => String(l.id) === listId) : data?.lists[0]
  useTitle(listId && active ? active.name : 'Your lists')

  return (
    <div className="min-h-svh bg-muted">
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-4 px-4 md:px-8">
          <Logo />
          <div className="flex min-w-0 items-center gap-3 sm:gap-5">
            <span className="hidden truncate text-[13px] text-muted-foreground sm:inline">{user?.email}</span>
            <ThemeToggle />
            <button
              type="button"
              onClick={logout}
              className="inline-flex h-10 shrink-0 items-center border border-border bg-background px-5 text-[13px] font-bold transition-colors hover:border-foreground"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-14">
        <h1
          className={`mb-8 text-[clamp(36px,4.5vw,52px)] font-medium leading-[1.08] tracking-[-0.055em] ${listId ? 'hidden md:block' : ''}`}
        >
          Your <Accent>lists.</Accent>
        </h1>

        {loadError ? (
          <div role="alert" className="rounded-2xl border border-border bg-background p-10 text-center">
            <p>{loadError}</p>
            <button
              type="button"
              onClick={store.retry}
              className="mt-5 h-11 bg-button px-6 text-sm font-bold text-white hover:bg-button-hover"
            >
              Try again
            </button>
          </div>
        ) : !data ? (
          <Loading />
        ) : (
          <div className="grid items-start gap-6 md:grid-cols-[300px_minmax(0,1fr)]">
            <div className={`rounded-2xl border border-border bg-background p-4 ${listId ? 'hidden md:block' : ''}`}>
              <TextForm
                label="New list name"
                submitLabel="Create"
                placeholder="New list"
                maxLength={100}
                onSubmit={async (name) => {
                  const list = await store.createList(name)
                  navigate(`/lists/${list.id}`)
                }}
              />
              {data.lists.length > 0 && (
                <nav aria-label="Your lists" className="mt-4">
                  <ul className="flex flex-col gap-1">
                    {data.lists.map((l) => {
                      const open = (data.items[l.id] ?? []).filter((i) => !i.is_done).length
                      const isActive = l.id === active?.id
                      return (
                        <li key={l.id}>
                          <Link
                            to={`/lists/${l.id}`}
                            aria-current={isActive ? 'page' : undefined}
                            className={`flex items-baseline justify-between gap-3 rounded-lg px-3 py-3 transition-colors hover:bg-muted ${
                              isActive ? 'md:bg-muted md:font-semibold' : ''
                            }`}
                          >
                            <span className="min-w-0 wrap-anywhere">{l.name}</span>
                            <span className="shrink-0 text-sm font-normal text-muted-foreground">{open} open</span>
                          </Link>
                        </li>
                      )
                    })}
                  </ul>
                </nav>
              )}
            </div>

            {active ? (
              <div className={listId ? '' : 'hidden md:block'}>
                <ListDetail
                  key={active.id}
                  list={active}
                  items={data.items[active.id] ?? []}
                  store={store}
                  onDeleted={() => navigate('/lists', { replace: true })}
                />
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-border bg-background p-10 text-center">
                {listId ? (
                  <>
                    <p className="font-semibold">We couldn’t find that list.</p>
                    <Link to="/lists" className="mt-2 inline-block font-semibold text-accent hover:underline">
                      See your lists
                    </Link>
                  </>
                ) : (
                  <>
                    <p className="font-semibold">No lists yet.</p>
                    <p className="mt-2 text-muted-foreground">Name your first one and press Create.</p>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}

function Loading() {
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    const id = setTimeout(() => setSlow(true), 4000)
    return () => clearTimeout(id)
  }, [])

  return (
    <div role="status" className="flex flex-col items-center gap-4 py-20 text-muted-foreground">
      <span className="size-8 animate-spin rounded-full border-2 border-border border-t-primary" />
      {slow ? 'Waking up the server. This can take up to a minute.' : 'Loading your lists…'}
    </div>
  )
}
