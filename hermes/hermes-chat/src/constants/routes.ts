export const ROUTES = {
  ROOT:        '/',
  LOGIN:       '/login',
  SIGNUP:      '/signup',
  FORGOT:      '/forgot-password',
  RESET:       '/reset-password',
  VERIFY:      '/verify',
  OAUTH_CB:    '/oauth2/callback',
  CHAT:        '/chat',
  CHAT_DM:     '/chat/:type/:id',
  SETTINGS:    '/settings',
  PROFILE:     '/profile',
} as const