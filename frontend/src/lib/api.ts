const API_URL = (import.meta.env.VITE_API_URL ?? 'https://atf-to-do-app.onrender.com').replace(/\/$/, '')

const TOKEN_KEY = 'tickd.token'

export const tokenStore = {
  get: () => {
    try {
      return localStorage.getItem(TOKEN_KEY)
    } catch {
      return null
    }
  },
  set: (token: string) => {
    try {
      localStorage.setItem(TOKEN_KEY, token)
    } catch {
      /* storage blocked: session lasts until refresh */
    }
  },
  clear: () => {
    try {
      localStorage.removeItem(TOKEN_KEY)
    } catch {
      /* ignore */
    }
  },
}

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

/** Called on any 401 from an authenticated request, so the app can sign out. */
let onUnauthorized: (() => void) | null = null
export const setUnauthorizedHandler = (fn: (() => void) | null) => {
  onUnauthorized = fn
}

type FastApiDetail = string | { msg: string; loc?: (string | number)[] }[] | undefined

function messageFrom(detail: FastApiDetail, fallback: string) {
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail) && detail.length) {
    return detail.map((d) => d.msg.replace(/^Value error, /, '')).join(' ')
  }
  return fallback
}

export async function api<T>(path: string, options: { method?: string; body?: unknown; auth?: boolean } = {}): Promise<T> {
  const { method = 'GET', body, auth = true } = options
  const headers: Record<string, string> = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const token = tokenStore.get()
  if (auth && token) headers.Authorization = `Bearer ${token}`

  let res: Response
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'Can’t reach the server. Check your connection and try again.')
  }

  if (res.status === 204) return undefined as T

  const data = await res.json().catch(() => undefined)
  if (!res.ok) {
    if (res.status === 401 && auth && token) onUnauthorized?.()
    throw new ApiError(res.status, messageFrom(data?.detail, 'Something went wrong. Please try again.'))
  }
  return data as T
}
