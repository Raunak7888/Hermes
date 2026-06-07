import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import { SETTINGS_KEY } from '@/constants/app'

type Theme = 'dark' | 'system'
type FontSize = 'sm' | 'md' | 'lg'
type MessageDensity = 'compact' | 'comfortable' | 'spacious'

interface Settings {
  theme: Theme
  fontSize: FontSize
  messageDensity: MessageDensity
  sendOnEnter: boolean
  showTimestamps: boolean
  showAvatars: boolean
  notificationsEnabled: boolean
  notificationSound: boolean
  enterToSend: boolean
  compactMode: boolean
  showOnlineStatus: boolean
}

interface SettingsStore extends Settings {
  update: <K extends keyof Settings>(key: K, value: Settings[K]) => void
  reset: () => void
}

const DEFAULTS: Settings = {
  theme: 'dark',
  fontSize: 'md',
  messageDensity: 'comfortable',
  sendOnEnter: true,
  showTimestamps: true,
  showAvatars: true,
  notificationsEnabled: true,
  notificationSound: true,
  enterToSend: true,
  compactMode: false,
  showOnlineStatus: true,
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    immer((set) => ({
      ...DEFAULTS,
      update: (key, value) => set(s => { (s as Settings)[key] = value as never }),
      reset: () => set(() => ({ ...DEFAULTS })),
    })),
    {
      name: SETTINGS_KEY,
      storage: createJSONStorage(() => localStorage),
    },
  ),
)