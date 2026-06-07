import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import { userService } from '@/services/user.service'
import type { SearchResult } from '@/types'

interface SearchStore {
  query: string
  results: SearchResult[]
  isLoading: boolean
  error: string | null
  isOpen: boolean

  setQuery: (q: string) => void
  search: (q: string, signal?: AbortSignal) => Promise<void>
  clear: () => void
  open: () => void
  close: () => void
}

export const useSearchStore = create<SearchStore>()(
  immer((set) => ({
    query: '',
    results: [],
    isLoading: false,
    error: null,
    isOpen: false,

    setQuery: (q) => set(s => { s.query = q }),

    search: async (q, signal) => {
      if (!q.trim()) {
        set(s => { s.results = []; s.isLoading = false })
        return
      }
      set(s => { s.isLoading = true; s.error = null })
      try {
        const results = await userService.search(q.slice(0, 100), signal)
        if (!signal?.aborted) {
          set(s => { s.results = results; s.isLoading = false })
        }
      } catch (err: unknown) {
        if (!signal?.aborted) {
          set(s => {
            s.isLoading = false
            s.error = (err as { message?: string })?.message || 'Search failed'
          })
        }
      }
    },

    clear: () => set(s => { s.query = ''; s.results = []; s.error = null }),
    open: ()  => set(s => { s.isOpen = true }),
    close: () => set(s => { s.isOpen = false; s.query = ''; s.results = [] }),
  })),
)
