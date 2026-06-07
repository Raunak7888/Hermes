import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import type { ModalType, Toast } from '@/types'

interface UIStore {
  modal: ModalType
  modalData: unknown
  isSidebarOpen: boolean
  isInfoPanelOpen: boolean
  toasts: Toast[]
  isMobile: boolean

  openModal: (type: ModalType, data?: unknown) => void
  closeModal: () => void
  toggleSidebar: () => void
  setSidebarOpen: (v: boolean) => void
  toggleInfoPanel: () => void
  setInfoPanelOpen: (v: boolean) => void
  addToast: (toast: Omit<Toast, 'id'>) => void
  removeToast: (id: string) => void
  setIsMobile: (v: boolean) => void
}

export const useUIStore = create<UIStore>()(
  immer((set) => ({
    modal: null,
    modalData: null,
    isSidebarOpen: true,
    isInfoPanelOpen: false,
    toasts: [],
    isMobile: window.innerWidth < 768,

    openModal: (type, data = null) => set(s => { s.modal = type; s.modalData = data }),
    closeModal: () => set(s => { s.modal = null; s.modalData = null }),

    toggleSidebar: () => set(s => { s.isSidebarOpen = !s.isSidebarOpen }),
    setSidebarOpen: (v) => set(s => { s.isSidebarOpen = v }),

    toggleInfoPanel: () => set(s => { s.isInfoPanelOpen = !s.isInfoPanelOpen }),
    setInfoPanelOpen: (v) => set(s => { s.isInfoPanelOpen = v }),

    addToast: (toast) => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2)}`
      set(s => { s.toasts.push({ ...toast, id }) })
    },

    removeToast: (id) => set(s => {
      s.toasts = s.toasts.filter((t: Toast) => t.id !== id)
    }),

    setIsMobile: (v) => set(s => { s.isMobile = v }),
  })),
)
