export const APP_NAME = import.meta.env.VITE_APP_NAME || 'Hermes'

export const TOKEN_KEY    = 'hermes_token'
export const USER_KEY     = 'hermes_user'
export const SETTINGS_KEY = 'hermes_settings'
export const CONVOS_KEY   = 'hermes_conversations'

// Persisted store keys — used during logout to wipe sensitive cached data
export const PERSISTED_CHATS_KEY  = 'hermes-chats'
export const PERSISTED_AUTH_KEY   = 'hermes-auth'
export const E2EE_PRIV_KEY        = 'hermes_e2ee_priv'
export const E2EE_GROUP_KEY_PREFIX = 'hermes_e2ee_gk_'

export const MESSAGE_MAX_LENGTH = 4096
export const SEARCH_MAX_LENGTH  = 100
export const FILE_MAX_MB        = 1
export const FILE_MAX_BYTES     = FILE_MAX_MB * 1024 * 1024
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
export const MESSAGE_HISTORY_DAYS = 30

export const DEBOUNCE_SEARCH_MS  = 350
export const TYPING_TIMEOUT_MS   = 2500
export const RECONNECT_DELAY_MS  = 3000
export const HEARTBEAT_MS        = 10000

export const WS_DESTINATIONS = {
  SEND_MESSAGE:   '/app/send/message',
  SEND_IMAGE:     '/app/send/image',
  GROUP_MESSAGE:  '/app/group/message',
  STATUS_UPDATE:  '/app/status/update',
} as const

export const WS_TOPICS = {
  PRIVATE:        (userId: number) => `/topic/user/${userId}/queue/private`,
  ACK:            (userId: number) => `/topic/user/${userId}/queue/ack`,
  // Fix: group ack now uses user ACK topic (same as private ack) to avoid userId/groupId collision
  GROUP:          (groupId: number) => `/topic/group/${groupId}`,
  // Fix: group join notifications use a dedicated user topic
  GROUP_JOIN:     (userId: number) => `/topic/user/${userId}/queue/groups`,
  STATUS:         '/topic/status',
} as const