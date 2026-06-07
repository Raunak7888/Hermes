// ── Domain Types ──────────────────────────────────────────────────────────────

export interface User {
  id: number
  username: string
  email: string
  enabled: boolean
  online: boolean
  roles: Role[]
  avatarUrl?: string
  bio?: string
}

export interface Role {
  id: number
  name: string
}

export interface AuthTokenResponse {
  token: string
  expiresIn: number
}

export interface MessageDTO {
  id: number
  content: string
  timestamp: string
  senderId: number
  receiverId: number
  tempId: number | null
  fileName: string | null
  localPreviewUrl?: string | null
  status: 'sent' | 'delivered' | 'read' | 'failed' | 'pending'
}

export interface GroupMessageDTO {
  id: number
  content: string
  timestamp: string
  senderName: string
  senderId: number
  groupId?: number
  tempId?: number | null
  fileName?: string | null
  localPreviewUrl?: string | null
}

export interface GroupDetails {
  id: number
  groupName: string
  createdBy: number
  createdAt: string
  members: GroupMember[]
  avatarUrl?: string
}

export interface GroupMember {
  id: number
  username: string
  avatarUrl?: string
  online?: boolean
}

export interface UserDataDTO {
  id: number
  name: string
  isGroup: boolean
}

export interface FileDTO {
  name: string
  type: string
  content: string
  size: number
}

// ── Chat / Conversation Types ─────────────────────────────────────────────────

export interface Conversation {
  id: string // `user_${userId}` or `group_${groupId}`
  partnerId: number
  partnerName: string
  isGroup: boolean
  lastMessage: string
  lastMessageTime: string
  unreadCount: number
  isPinned: boolean
  isArchived: boolean
  partnerOnline?: boolean
  lastMessageSenderId?: number
  typing?: boolean
  avatarUrl?: string
}

// ── WebSocket Frame Types ─────────────────────────────────────────────────────

export interface WSSendMessage {
  senderId: number
  receiverId: number
  content: string
  tempId: number
}

export interface WSSendImage {
  file: string
  fileName: string
  fileType: string
  fileSize: string
  userId: number
  receiverId: number
  tempId: number
  isGroup: string
}

export interface WSGroupMessage {
  content: string
  senderId: number
  groupId: number
  tempId: number
}

export interface WSStatusUpdate {
  userId: number
}

export interface WSAck {
  tempId: number
  status: 'sent' | 'failed'
  id?: number
  content?: string
  senderId?: number
  receiverId?: number
  fileName?: string
  isGroup?: boolean
  timestamp?: string
}

// ── Store Types ───────────────────────────────────────────────────────────────

export interface AuthState {
  token: string | null
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
}

export interface MessageState {
  messages: Record<string, MessageDTO[] | GroupMessageDTO[]>
  loading: Record<string, boolean>
  hasMore: Record<string, boolean>
  optimistic: Record<string, OptimisticMessage>
}

export interface OptimisticMessage {
  tempId: number
  status: 'pending' | 'sent' | 'failed'
}

export type MessageItem = (MessageDTO | GroupMessageDTO) & {
  _isOwn?: boolean
  _isGroup?: boolean
}

// ── UI Types ──────────────────────────────────────────────────────────────────

export type ModalType =
  | 'create-group'
  | 'image-preview'
  | 'edit-profile'
  | 'group-info'
  | 'group-settings'
  | 'member-list'
  | 'confirm-delete'
  | null

export interface Toast {
  id: string
  type: 'success' | 'error' | 'info' | 'warning'
  message: string
  duration?: number
}

export type ChatFilter = 'all' | 'unread' | 'groups' | 'direct'

export interface TypingState {
  [conversationId: string]: {
    isTyping: boolean
    username?: string
    timeout?: ReturnType<typeof setTimeout>
  }
}

// ── API Layer Types ───────────────────────────────────────────────────────────

export interface ApiError {
  message: string
  status: number
  code?: string
}

export interface PaginationParams {
  page?: number
  size?: number
  days?: number
}

export interface SignupPayload {
  email: string
  password: string
  username: string
}

export interface LoginPayload {
  email: string
  password: string
}

export interface VerifyPayload {
  email: string
  verificationCode: string
}

export interface ForgetPayload {
  email: string
}

export interface ResetPayload {
  email: string
  passwordResetCode: string
  newPassword: string
}

export interface CreateGroupPayload {
  groupName: string
  createdBy: number
  memberIds: number[]
}

export interface SearchResult {
  id: number
  name: string
  isGroup: boolean
  online?: boolean
  avatarUrl?: string
}