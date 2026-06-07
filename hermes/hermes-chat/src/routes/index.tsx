import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { ROUTES } from '@/constants/routes'
import { ProtectedRoute } from './ProtectedRoute'
import { AuthRoute } from './AuthRoute'
import { PageLoader } from '@/ui/PageLoader/PageLoader'
import LandingPage from '@/pages/LandingPage'

const AuthPage     = lazy(() => import('@/pages/AuthPage'))
const ChatPage     = lazy(() => import('@/pages/ChatPage'))
const SettingsPage = lazy(() => import('@/pages/SettingsPage'))

export function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path={ROUTES.ROOT} element={<LandingPage />} />

        {/* Auth routes */}
        <Route element={<AuthRoute />}>
          <Route path={ROUTES.LOGIN}    element={<AuthPage mode="login" />} />
          <Route path={ROUTES.SIGNUP}   element={<AuthPage mode="signup" />} />
          <Route path={ROUTES.FORGOT}   element={<AuthPage mode="forgot" />} />
          <Route path={ROUTES.RESET}    element={<AuthPage mode="reset" />} />
          <Route path={ROUTES.VERIFY}   element={<AuthPage mode="verify" />} />
          <Route path={ROUTES.OAUTH_CB} element={<AuthPage mode="oauth-callback" />} />
        </Route>

        {/* Protected routes */}
        <Route 
        element={<ProtectedRoute />}
        >
          <Route path={ROUTES.CHAT}    element={<ChatPage />} />
          <Route path={ROUTES.CHAT_DM} element={<ChatPage />} />
          <Route path={ROUTES.SETTINGS} element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<Navigate to={ROUTES.CHAT} replace />} />
      </Routes>
    </Suspense>
  )
}