import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'

interface NotificationItem {
  id: string
  convId: string
  senderName: string
  content: string
  timestamp: string
  read: boolean
}

interface NotificationStore {
  notifications: NotificationItem[]
  unreadCount: number
  permissionGranted: boolean

  addNotification: (n: Omit<NotificationItem, 'id' | 'read'>) => void
  markRead: (id: string) => void
  markAllRead: () => void
  clear: () => void
  requestPermission: () => Promise<void>
  showBrowserNotification: (title: string, body: string) => void
}

export const useNotificationStore = create<NotificationStore>()(
  immer((set, get) => ({
    notifications: [],
    unreadCount: 0,
    permissionGranted: Notification?.permission === 'granted',

    addNotification: (n) => {
      const id = `notif_${Date.now()}`
      set(s => {
        s.notifications.unshift({ ...n, id, read: false })
        s.unreadCount++
        if (s.notifications.length > 100) s.notifications.pop()
      })
    },

    markRead: (id) => {
      set(s => {
        const notif = s.notifications.find((n: NotificationItem) => n.id === id)
        if (notif && !notif.read) {
          notif.read = true
          s.unreadCount = Math.max(0, s.unreadCount - 1)
        }
      })
    },

    markAllRead: () => {
      set(s => {
        s.notifications.forEach((n: NotificationItem) => { n.read = true })
        s.unreadCount = 0
      })
    },

    clear: () => set(s => { s.notifications = []; s.unreadCount = 0 }),

    requestPermission: async () => {
      if (!('Notification' in window)) return
      const result = await Notification.requestPermission()
      set(s => { s.permissionGranted = result === 'granted' })
    },

    showBrowserNotification: (title, body) => {
      if (!get().permissionGranted) return
      if (document.hasFocus()) return
      try {
        new Notification(title, { body, icon: '/hermes.svg', silent: false })
      } catch {/* empty */ }
    },
  })),
)
