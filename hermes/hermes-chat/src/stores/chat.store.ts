import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import type { ChatFilter, Conversation } from '@/types'

interface ChatStore {
  conversations: Conversation[]
  activeConvId: string | null
  filter: ChatFilter
  isLoading: boolean
  setActiveConv: (convId: string | null) => void
  addOrUpdateConversation: (conv: Conversation) => void
  updateLastMessage: (convId: string, content: string, ts: string, senderId: number) => void
  incrementUnread: (convId: string) => void
  resetUnread: (convId: string) => void
  pinConversation: (convId: string) => void
  archiveConversation: (convId: string) => void
  removeConversation: (convId: string) => void
  setFilter: (f: ChatFilter) => void
  setTyping: (convId: string, isTyping: boolean) => void
  updateOnlineStatus: (username: string, isOnline: boolean) => void
  getConversation: (convId: string) => Conversation | undefined
  filteredConversations: () => Conversation[]
  sortedConversations: () => Conversation[]
}

export const useChatStore = create<ChatStore>()(
  persist(
    immer((set, get) => ({
      conversations: [],
      activeConvId: null,
      filter: 'all',
      isLoading: false,

      setActiveConv: (convId) => {
        set((s) => {
          s.activeConvId = convId
          if (!convId) return

          const idx = s.conversations.findIndex((c: Conversation) => c.id === convId)
          if (idx !== -1) {
            s.conversations[idx].unreadCount = 0
          }
        })
      },

      addOrUpdateConversation: (conv) => {
        set((s) => {
          const idx = s.conversations.findIndex((c: Conversation) => c.id === conv.id)
          if (idx !== -1) {
            s.conversations[idx] = { ...s.conversations[idx], ...conv }
            return
          }

          s.conversations.unshift(conv)
        })
      },

      updateLastMessage: (convId, content, ts, senderId) => {
        set((s) => {
          const idx = s.conversations.findIndex((c: Conversation) => c.id === convId)
          if (idx === -1) return

          const isActive = s.activeConvId === convId
          s.conversations[idx].lastMessage = content.startsWith('---FILE---') ? 'Attachment' : content
          s.conversations[idx].lastMessageTime = ts
          s.conversations[idx].lastMessageSenderId = senderId

          if (!isActive) {
            s.conversations[idx].unreadCount = (s.conversations[idx].unreadCount || 0) + 1
          }

          const [conv] = s.conversations.splice(idx, 1)
          if (!conv) return

          if (conv.isPinned) {
            s.conversations.unshift(conv)
            return
          }

          const firstUnpinned = s.conversations.findIndex((c: Conversation) => !c.isPinned)
          if (firstUnpinned === -1) {
            s.conversations.push(conv)
          } else {
            s.conversations.splice(firstUnpinned, 0, conv)
          }
        })
      },

      incrementUnread: (convId) => {
        set((s) => {
          const idx = s.conversations.findIndex((c: Conversation) => c.id === convId)
          if (idx !== -1) {
            s.conversations[idx].unreadCount++
          }
        })
      },

      resetUnread: (convId) => {
        set((s) => {
          const idx = s.conversations.findIndex((c: Conversation) => c.id === convId)
          if (idx !== -1) {
            s.conversations[idx].unreadCount = 0
          }
        })
      },

      pinConversation: (convId) => {
        set((s) => {
          const idx = s.conversations.findIndex((c: Conversation) => c.id === convId)
          if (idx !== -1) {
            s.conversations[idx].isPinned = !s.conversations[idx].isPinned
          }
        })
      },

      archiveConversation: (convId) => {
        set((s) => {
          const idx = s.conversations.findIndex((c: Conversation) => c.id === convId)
          if (idx !== -1) {
            s.conversations[idx].isArchived = !s.conversations[idx].isArchived
          }
        })
      },

      removeConversation: (convId) => {
        set((s) => {
          s.conversations = s.conversations.filter((c: Conversation) => c.id !== convId)
        })
      },

      setFilter: (f) => {
        set((s) => {
          s.filter = f
        })
      },

      setTyping: (convId, isTyping) => {
        set((s) => {
          const idx = s.conversations.findIndex((c: Conversation) => c.id === convId)
          if (idx !== -1) {
            s.conversations[idx].typing = isTyping
          }
        })
      },

      updateOnlineStatus: (username, isOnline) => {
        set((s) => {
          s.conversations.forEach((c: Conversation) => {
            if (!c.isGroup && c.partnerName === username) {
              c.partnerOnline = isOnline
            }
          })
        })
      },

      getConversation: (convId) => {
        return get().conversations.find((c: Conversation) => c.id === convId)
      },

      filteredConversations: () => {
        const { conversations, filter } = get()
        return conversations.filter((c: Conversation) => {
          if (c.isArchived && filter !== 'all') return false

          switch (filter) {
            case 'unread':
              return c.unreadCount > 0
            case 'groups':
              return c.isGroup
            case 'direct':
              return !c.isGroup
            default:
              return !c.isArchived || filter === 'all'
          }
        })
      },

      sortedConversations: () => {
        const convs = get().filteredConversations()
        return [...convs].sort((a, b) => {
          if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1
          return new Date(b.lastMessageTime || 0).getTime() - new Date(a.lastMessageTime || 0).getTime()
        })
      },
    })),
    {
      name: 'hermes-chats',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ conversations: s.conversations }),
    },
  ),
)
