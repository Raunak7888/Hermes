import { useEffect } from 'react'
import { useAuthStore } from '@/stores/auth.store'
import { useSocketStore } from '@/stores/socket.store'
import { useE2EEStore } from '@/stores/e2ee.store'
import { useMessageStore } from '@/stores/message.store'
import { TOKEN_KEY, PERSISTED_CHATS_KEY } from '@/constants/app'

interface Props { children: React.ReactNode }

export function AuthProvider({ children }: Props) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const userId = useAuthStore((state) => state.user?.id)
  const logout = useAuthStore((state) => state.logout)
  const fetchMe = useAuthStore((state) => state.fetchMe)
  const connect = useSocketStore((state) => state.connect)
  const disconnect = useSocketStore((state) => state.disconnect)
  const initE2EE = useE2EEStore((state) => state.init)

  // Rehydrate user on mount if token exists
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (token && !isAuthenticated) {
      fetchMe()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Connect/disconnect WebSocket based on auth state
  useEffect(() => {
    if (isAuthenticated && userId) {
      connect(userId)
    } else {
      disconnect()
    }
    return () => {}
  }, [connect, disconnect, isAuthenticated, userId])

  // Initialize E2EE when authenticated
  useEffect(() => {
    if (isAuthenticated && userId) {
      initE2EE().catch(() => {
        // E2EE init failure is non-fatal — app continues in plaintext mode
      })
    }
  }, [isAuthenticated, userId, initE2EE])

  // Listen for HTTP 401 responses (token expired mid-session)
  useEffect(() => {
    const handler = () => logout()
    window.addEventListener('auth:unauthorized', handler)
    return () => window.removeEventListener('auth:unauthorized', handler)
  }, [logout])

  // Fix: listen for logout event to clear in-memory stores
  // This avoids circular imports in auth.store.ts
  useEffect(() => {
    const handler = () => {
      useMessageStore.getState().clearAll()
      // Clear chat store persisted state by resetting to empty
      // (localStorage was already cleared in auth.store logout)
      // Reload the persisted state — it will be empty since localStorage was cleared
      localStorage.removeItem(PERSISTED_CHATS_KEY)
    }
    window.addEventListener('auth:logout', handler)
    return () => window.removeEventListener('auth:logout', handler)
  }, [])

  return <>{children}</>
}