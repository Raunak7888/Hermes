export const storage = {
  get<T>(key: string): T | null {
    try {
      const raw = localStorage.getItem(key)
      if (raw === null) return null
      return JSON.parse(raw) as T
    } catch {
      return null
    }
  },

  set(key: string, value: unknown) {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch { /* empty */ }
  },

  remove(key: string) {
    try {
      localStorage.removeItem(key)
    } catch { /* empty */ }
  },

  clear() {
    try {
      localStorage.clear()
    } catch { /* empty */ }
  },
}