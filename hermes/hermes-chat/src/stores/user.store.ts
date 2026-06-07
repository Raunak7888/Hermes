import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import { userService } from '@/services/user.service'
import type { UserDataDTO } from '@/types'

interface UserStore {
  users: Record<number, UserDataDTO>
  loading: Set<number>

  fetchUserData: (userId: number) => Promise<UserDataDTO | null>
  getUser: (userId: number) => UserDataDTO | undefined
  cacheUser: (user: UserDataDTO) => void
}

export const useUserStore = create<UserStore>()(
  immer((set, get) => ({
    users: {},
    loading: new Set(),

    fetchUserData: async (userId) => {
      const cached = get().users[userId]
      if (cached) return cached
      if (get().loading.has(userId)) return null

      set(s => { s.loading.add(userId) })
      try {
        const data = await userService.getUserData(userId)
        set(s => {
          s.users[userId] = data
          s.loading.delete(userId)
        })
        return data
      } catch {
        set(s => { s.loading.delete(userId) })
        return null
      }
    },

    getUser: (userId) => get().users[userId],

    cacheUser: (user) => {
      set(s => { s.users[user.id] = user })
    },
  })),
)