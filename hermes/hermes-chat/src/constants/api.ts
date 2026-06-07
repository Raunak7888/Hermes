export const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "https://api.23.236.54.241.nip.io"
  // For development, you can set VITE_API_BASE_URL=http://localhost:8080 or similar.
export const WS_URL =
  import.meta.env.VITE_WS_URL ||
  "https://api.23.236.54.241.nip.io/chat"

export const ENDPOINTS = {
  // Auth
  SIGNUP:  '/auth/signup',
  LOGIN:   '/auth/login',
  VERIFY:  '/auth/verify',
  RESEND:  '/auth/resend',
  FORGET:  '/auth/forget',
  RESET:   '/auth/reset',
  OAUTH_GOOGLE_AUTHORIZE: '/auth/oauth2/authorize/google',

  // User
  ME:         '/me',
  USER_ID:    '/auth/api/user',
  USER_DATA:  '/auth/Data/UserData',
  SEARCH:     '/auth/Data/Search',

  // Messages
  MESSAGES:   '/auth/messages/user',

  // Files
  FILES:      '/auth/files/show',

  // Groups
  CREATE_GROUP:   '/auth/create',
  MY_GROUPS:      '/auth/groups/my',
  GROUP_DETAILS:  (groupId: number) => `/auth/groups/${groupId}`,

  // E2EE Key Exchange
  E2EE_KEYS:       '/auth/keys',
  E2EE_KEY_BY_ID:  (userId: number) => `/auth/keys/${userId}`,
} as const

export const RATE_LIMITS = {
  LOGIN:   { requests: 5,  windowMs: 60_000 },
  SIGNUP:  { requests: 3,  windowMs: 60_000 },
  FORGET:  { requests: 5,  windowMs: 60_000 },
  RESET:   { requests: 5,  windowMs: 60_000 },
  RESEND:  { requests: 3,  windowMs: 60_000 },
  VERIFY:  { requests: 10, windowMs: 60_000 },
  DEFAULT: { requests: 120,windowMs: 60_000 },
} as const
