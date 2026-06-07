import { useEffect } from 'react'
import { AuthProvider }  from '@/providers/AuthProvider'
import { ToastProvider } from '@/providers/ToastProvider'
import { AppRoutes }     from '@/routes/index'
import { useUIStore }    from '@/stores/ui.store'

export default function App() {
  const setIsMobile = useUIStore(s => s.setIsMobile)

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handler, { passive: true })
    return () => window.removeEventListener('resize', handler)
  }, [setIsMobile])

  return (
    <AuthProvider>
      <AppRoutes />
      <ToastProvider />
    </AuthProvider>
  )
}
