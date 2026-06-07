import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import { useChatStore } from './chat.store'

interface PresenceStore {
  onlineUsers: Record<string, boolean>
  setStatus: (username: string, isOnline: boolean) => void
  isOnline: (username: string) => boolean
}

export const usePresenceStore = create<PresenceStore>()(
  immer((set, get) => ({
    onlineUsers: {},

    setStatus: (username, isOnline) => {
      set(s => { s.onlineUsers[username] = isOnline })
      useChatStore.getState().updateOnlineStatus(username, isOnline)
    },

    isOnline: (username) => get().onlineUsers[username] ?? false,
  })),
)