import { useCallback, useEffect, useRef, useState } from 'react'
import { api, ApiError } from './api'

export type TodoList = { id: number; name: string }
export type TodoItem = {
  id: number
  text: string
  is_done: boolean
  list_id: number
  due_date?: string | null
  is_overdue?: boolean
}

export function fetchScheduledItems(listId: number, schedule: { date: string } | { upcoming: true }) {
  const path = `/lists/${listId}/items`
  return api<TodoItem[]>('date' in schedule ? `${path}?due_date=${encodeURIComponent(schedule.date)}` : `${path}/upcoming`)
}

type Data = { lists: TodoList[]; items: Record<number, TodoItem[]> }

// The API returns rows in no fixed order, so sort by id to keep them from jumping around.
const byId = (a: { id: number }, b: { id: number }) => a.id - b.id

const isGone = (err: unknown) => err instanceof ApiError && err.status === 404

async function fetchAll(): Promise<Data> {
  const lists = (await api<TodoList[]>('/lists/')).sort(byId)
  const entries = await Promise.all(
    lists.map(async (l) => {
      const items = await api<TodoItem[]>(`/lists/${l.id}/items`).catch((err) => {
        if (isGone(err)) return []
        throw err
      })
      return [l.id, items.sort(byId)] as const
    }),
  )
  return { lists, items: Object.fromEntries(entries) }
}

/** Loads the user's lists and items, and keeps local state in step with the API. */
export function useLists() {
  const [data, setData] = useState<Data | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const toggleQueue = useRef(new Map<number, Promise<unknown>>())

  const load = useCallback(
    () =>
      fetchAll().then(
        (d) => {
          setData(d)
          setLoadError(null)
        },
        (err: Error) => setLoadError(err.message),
      ),
    [],
  )

  useEffect(() => {
    void load()
  }, [load])

  const retry = () => {
    setLoadError(null)
    void load()
  }

  const setItems = (listId: number, fn: (items: TodoItem[]) => TodoItem[]) =>
    setData((d) => d && { ...d, items: { ...d.items, [listId]: fn(d.items[listId] ?? []) } })

  const replaceItem = (listId: number, id: number, patch: Partial<TodoItem>) =>
    setItems(listId, (items) => items.map((i) => (i.id === id ? { ...i, ...patch } : i)))

  async function createList(name: string) {
    const list = await api<TodoList>('/lists/', { method: 'POST', body: { name } })
    setData((d) => d && { lists: [...d.lists, list], items: { ...d.items, [list.id]: [] } })
    return list
  }

  async function renameList(id: number, name: string) {
    const list = await api<TodoList>(`/lists/${id}`, { method: 'PATCH', body: { name } })
    setData((d) => d && { ...d, lists: d.lists.map((l) => (l.id === id ? list : l)) })
  }

  async function deleteList(id: number) {
    await api(`/lists/${id}`, { method: 'DELETE' }).catch((err) => {
      if (!isGone(err)) throw err
    })
    setData((d) => d && { ...d, lists: d.lists.filter((l) => l.id !== id) })
  }

  async function addItem(listId: number, text: string, due_date?: string | null) {
    const item = await api<TodoItem>(`/lists/${listId}/items`, { method: 'POST', body: { text, due_date } })
    setItems(listId, (items) => [...items, item])
  }

  async function editItem(item: TodoItem, text: string, due_date?: string | null) {
    const saved = await api<TodoItem>(`/items/${item.id}`, { method: 'PATCH', body: { text, due_date } })
    replaceItem(item.list_id, item.id, { text: saved.text, due_date: saved.due_date, is_overdue: saved.is_overdue })
  }

  /** Updates the screen at once. Requests for one item run in order, so fast clicks end up right. */
  async function toggleItem(item: TodoItem) {
    const is_done = !item.is_done
    replaceItem(item.list_id, item.id, { is_done })
    const previous = toggleQueue.current.get(item.id) ?? Promise.resolve()
    const request = previous
      .catch(() => undefined)
      .then(() => api<TodoItem>(`/items/${item.id}`, { method: 'PATCH', body: { is_done } }))
    toggleQueue.current.set(item.id, request)
    try {
      const saved = await request
      replaceItem(item.list_id, item.id, { is_overdue: saved.is_overdue })
    } catch (err) {
      replaceItem(item.list_id, item.id, { is_done: !is_done })
      throw err
    }
  }

  async function deleteItem(item: TodoItem) {
    await api(`/items/${item.id}`, { method: 'DELETE' }).catch((err) => {
      if (!isGone(err)) throw err
    })
    setItems(item.list_id, (items) => items.filter((i) => i.id !== item.id))
  }

  async function clearDone(listId: number) {
    const done = (data?.items[listId] ?? []).filter((i) => i.is_done)
    const results = await Promise.allSettled(done.map(deleteItem))
    const failed = results.find((r) => r.status === 'rejected')
    if (failed) throw failed.reason
  }

  return { data, loadError, retry, createList, renameList, deleteList, addItem, editItem, toggleItem, deleteItem, clearDone }
}
