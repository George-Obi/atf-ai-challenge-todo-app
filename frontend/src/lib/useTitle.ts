import { useEffect } from 'react'

/** Names the browser tab, which screen readers also announce. */
export function useTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · Tickd`
  }, [title])
}
