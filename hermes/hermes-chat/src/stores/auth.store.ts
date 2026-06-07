import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import { authService } from '@/services/auth.service'
import {
  TOKEN_KEY, USER_KEY, PERSISTED_CHATS_KEY,
  E2EE_PRIV_KEY, E2EE_GROUP_KEY_PREFIX
} from '@/constants/app'
import type { User, LoginPayload, SignupPayload, VerifyPayload, ForgetPayload, ResetPayload } from '@/types'

interface AuthStore {
  token: string | null
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  pendingVerifyEmail: string | null
  sessionExpired: boolean

  login: (payload: LoginPayload) => Promise<void>
  loginWithToken: (token: string) => Promise<void>
  signup: (payload: SignupPayload) => Promise<void>
  verify: (payload: VerifyPayload) => Promise<void>
  resend: (email: string) => Promise<void>
  forget: (payload: ForgetPayload) => Promise<void>
  reset: (payload: ResetPayload) => Promise<void>
  logout: () => void
  fetchMe: () => Promise<void>
  setError: (err: string | null) => void
  clearError: () => void
  setPendingEmail: (email: string) => void
  setSessionExpired: (expired: boolean) => void
}

export const useAuthStore = create<AuthStore>()(
  persist(
    immer((set, get) => ({
      token: null,
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      pendingVerifyEmail: null,
      sessionExpired: false,

      login: async (payload) => {
        set(s => { s.isLoading = true; s.error = null; s.sessionExpired = false })
        try {
          const res = await authService.login(payload)
          await get().loginWithToken(res.token)
        } catch (err: unknown) {
          set(s => {
            s.isLoading = false
            s.error = (err as { message?: string })?.message || 'Login failed'
          })
          throw err
        }
      },

      loginWithToken: async (token) => {
        set(s => { s.isLoading = true; s.error = null; s.sessionExpired = false })
        localStorage.setItem(TOKEN_KEY, token)
        set(s => { s.token = token })

        try {
          const user = await authService.me()
          set(s => {
            s.user = user
            s.isAuthenticated = true
            s.isLoading = false
          })
        } catch (err: unknown) {
          localStorage.removeItem(TOKEN_KEY)
          set(s => {
            s.token = null
            s.user = null
            s.isAuthenticated = false
            s.isLoading = false
            s.error = (err as { message?: string })?.message || 'Authentication failed'
          })
          throw err
        }
      },

      signup: async (payload) => {
        set(s => { s.isLoading = true; s.error = null; s.sessionExpired = false })
        try {
          await authService.signup(payload)
          set(s => {
            s.isLoading = false
            s.pendingVerifyEmail = payload.email
          })
        } catch (err: unknown) {
          set(s => {
            s.isLoading = false
            s.error = (err as { message?: string })?.message || 'Signup failed'
          })
          throw err
        }
      },

      verify: async (payload) => {
        set(s => { s.isLoading = true; s.error = null })
        try {
          await authService.verify(payload)
          set(s => { s.isLoading = false })
        } catch (err: unknown) {
          set(s => {
            s.isLoading = false
            s.error = (err as { message?: string })?.message || 'Verification failed'
          })
          throw err
        }
      },

      resend: async (email) => {
        set(s => { s.isLoading = true; s.error = null })
        try {
          await authService.resend(email)
          set(s => { s.isLoading = false })
        } catch (err: unknown) {
          set(s => {
            s.isLoading = false
            s.error = (err as { message?: string })?.message || 'Failed to resend'
          })
          throw err
        }
      },

      forget: async (payload) => {
        set(s => { s.isLoading = true; s.error = null })
        try {
          await authService.forget(payload)
          set(s => {
            s.isLoading = false
            s.pendingVerifyEmail = payload.email
          })
        } catch (err: unknown) {
          set(s => {
            s.isLoading = false
            s.error = (err as { message?: string })?.message || 'Request failed'
          })
          throw err
        }
      },

      reset: async (payload) => {
        set(s => { s.isLoading = true; s.error = null })
        try {
          await authService.reset(payload)
          set(s => { s.isLoading = false })
        } catch (err: unknown) {
          set(s => {
            s.isLoading = false
            s.error = (err as { message?: string })?.message || 'Reset failed'
          })
          throw err
        }
      },

      fetchMe: async () => {
        set(s => { s.isLoading = true })
        try {
          const user = await authService.me()
          set(s => {
            s.user = user
            s.isAuthenticated = true
            s.isLoading = false
            s.token = localStorage.getItem(TOKEN_KEY)
          })
        } catch {
          localStorage.removeItem(TOKEN_KEY)
          set(s => {
            s.token = null
            s.user = null
            s.isLoading = false
            s.isAuthenticated = false
          })
        }
      },

      // Fix: complete logout — clear all persisted and sensitive data
      logout: () => {
        localStorage.removeItem(TOKEN_KEY)
        localStorage.removeItem(USER_KEY)
        // Clear persisted conversation list (contains partner names, preview text)
        localStorage.removeItem(PERSISTED_CHATS_KEY)
        // Clear E2EE private key and all group keys for security
        localStorage.removeItem(E2EE_PRIV_KEY)
        Object.keys(localStorage)
          .filter(k => k.startsWith(E2EE_GROUP_KEY_PREFIX))
          .forEach(k => localStorage.removeItem(k))

        // Dispatch event so other stores can clear their in-memory state
        window.dispatchEvent(new CustomEvent('auth:logout'))

        set(s => {
          s.token = null
          s.user = null
          s.isAuthenticated = false
          s.error = null
          s.pendingVerifyEmail = null
          s.sessionExpired = false
        })
      },

      setError: (err) => set(s => { s.error = err }),
      clearError: () => set(s => { s.error = null }),
      setPendingEmail: (email) => set(s => { s.pendingVerifyEmail = email }),
      setSessionExpired: (expired) => set(s => { s.sessionExpired = expired }),
    })),
    {
      name: 'hermes-auth',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ token: s.token, user: s.user, isAuthenticated: s.isAuthenticated }),
    },
  ),
)