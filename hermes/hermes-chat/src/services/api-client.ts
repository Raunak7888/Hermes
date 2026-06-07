import { API_BASE } from '@/constants/api'
import { TOKEN_KEY } from '@/constants/app'
import type { ApiError } from '@/types'

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

interface RequestOptions {
  method?: HttpMethod
  body?: unknown
  params?: Record<string, string | number | boolean | undefined>
  signal?: AbortSignal
  auth?: boolean
}

interface RetryOptions {
  attempts: number
  delayMs: number
}

const DEFAULT_RETRY: RetryOptions = { attempts: 2, delayMs: 500 }

function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

function buildUrl(path: string, params?: Record<string, string | number | boolean | undefined>): string {
  const url = new URL(`${API_BASE}${path}`)
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null) {
        url.searchParams.set(k, String(v))
      }
    })
  }
  return url.toString()
}

async function parseError(res: Response): Promise<ApiError> {
  let message = `HTTP ${res.status}`
  try {
    const body = await res.json()
    message = body.message || body.error || body.email || JSON.stringify(body) || message
  } catch {
    try { message = await res.text() || message } catch {/* empty */ }
  }
  return { message, status: res.status }
}

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

async function request<T>(
  path: string,
  options: RequestOptions = {},
  retry: RetryOptions = DEFAULT_RETRY,
): Promise<T> {
  const { method = 'GET', body, params, signal, auth = true } = options

  const headers: Record<string, string> = {}
  if (body !== undefined && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
  }

  if (auth) {
    const token = getToken()
    if (token) headers['Authorization'] = `Bearer ${token}`
  }

  const url = buildUrl(path, params)

  let lastError: ApiError = { message: 'Request failed', status: 0 }

  for (let attempt = 0; attempt <= retry.attempts; attempt++) {
    try {
      const res = await fetch(url, {
        method,
        headers,
        body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
        signal,
      })

      if (res.status === 401) {
        // Clear stale token
        localStorage.removeItem(TOKEN_KEY)
        window.dispatchEvent(new CustomEvent('auth:unauthorized'))
        throw { message: 'Unauthorized', status: 401 }
      }

      if (!res.ok) {
        const err = await parseError(res)
        // Don't retry 4xx
        if (res.status >= 400 && res.status < 500) throw err
        lastError = err
        if (attempt < retry.attempts) {
          await sleep(retry.delayMs * (attempt + 1))
          continue
        }
        throw err
      }

      // 204 No Content
      if (res.status === 204) return undefined as T

      const contentType = res.headers.get('Content-Type') || ''
      if (contentType.includes('application/json')) {
        return res.json() as Promise<T>
      }
      return res.text() as unknown as T

    } catch (err) {
      if (err && typeof err === 'object' && 'status' in err) throw err
      if ((err as Error)?.name === 'AbortError') throw { message: 'Request cancelled', status: 0 }
      lastError = { message: (err as Error)?.message || 'Network error', status: 0 }
      if (attempt < retry.attempts) {
        await sleep(retry.delayMs * (attempt + 1))
      }
    }
  }

  throw lastError
}

export const apiClient = {
  get: <T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'GET' }),

  post: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'POST', body }),

  put: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'PUT', body }),

  patch: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'PATCH', body }),

  delete: <T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'DELETE' }),
}

export type { ApiError }