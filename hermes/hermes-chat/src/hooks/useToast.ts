import { useUIStore } from '@/stores/ui.store'

export function useToast() {
  const addToast = useUIStore(s => s.addToast)

  return {
    success: (message: string) => addToast({ type: 'success', message, duration: 3000 }),
    error:   (message: string) => addToast({ type: 'error',   message, duration: 4000 }),
    info:    (message: string) => addToast({ type: 'info',    message, duration: 3000 }),
    warning: (message: string) => addToast({ type: 'warning', message, duration: 3500 }),
  }
}