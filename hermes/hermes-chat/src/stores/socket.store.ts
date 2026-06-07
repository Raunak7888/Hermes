import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import { socketService } from '@/services/socket.service'
import { useMessageStore } from './message.store'
import { usePresenceStore } from './presence.store'
import { useChatStore } from './chat.store'
import { useAuthStore } from './auth.store'
import { useE2EEStore } from './e2ee.store'
import { useUserStore } from './user.store'
import { groupService } from '@/services/group.service'
import type { MessageDTO, GroupMessageDTO, WSAck } from '@/types'
import { generateTempId, makeConversationId } from '@/utils/format'
import { now } from '@/utils/date'

type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error'

interface SocketStore {
  status: ConnectionStatus
  error: string | null

  connect: (userId: number) => void
  disconnect: () => void
  subscribeToGroup: (groupId: number) => void
  unsubscribeFromGroup: (groupId: number) => void

  sendPrivateMessage: (senderId: number, receiverId: number, content: string) => number
  sendGroupMessage: (senderId: number, groupId: number, content: string) => number
  sendImage: (payload: {
    file: string; fileName: string; fileType: string; fileSize: string;
    userId: number; receiverId: number; isGroup: boolean
  }) => number
  updateStatus: (userId: number) => void
}

export const useSocketStore = create<SocketStore>()(
  immer((set) => ({
    status: 'disconnected',
    error: null,

    connect: (userId) => {
      set(s => { s.status = 'connecting' })

      socketService.connect(userId, {
        onConnect: () => {
          set(s => { s.status = 'connected'; s.error = null })
          socketService.updateStatus(userId)

          // Re-subscribe to all known group conversations (handles reconnect)
          const convs = useChatStore.getState().conversations
          convs.forEach(c => {
            if (c.isGroup) socketService.subscribeToGroup(c.partnerId)
          })

          // Fix: fetch all groups the user is a member of from backend
          // This handles: first login, cleared state, groups joined while offline
          groupService.getMyGroups().then(groups => {
            const { addOrUpdateConversation } = useChatStore.getState()
            groups.forEach(g => {
              const convId = makeConversationId(g.id, true)
              const existing = useChatStore.getState().conversations.find(c => c.id === convId)
              if (!existing) {
                addOrUpdateConversation({
                  id: convId,
                  partnerId: g.id,
                  partnerName: g.groupName,
                  isGroup: true,
                  lastMessage: '',
                  lastMessageTime: g.createdAt,
                  unreadCount: 0,
                  isPinned: false,
                  isArchived: false,
                })
              }
              socketService.subscribeToGroup(g.id)
            })
          }).catch(() => { /* non-fatal */ })
        },

        onDisconnect: () => {
          set(s => { s.status = 'disconnected' })
        },

        onError: (err) => {
          const errMsg = err && typeof err === 'object' && 'headers' in err
            ? (err as { headers?: { message?: string } }).headers?.message || String(err)
            : String(err)
          set(s => { s.status = 'error'; s.error = errMsg })

          if (errMsg.includes('JWT token is expired') || errMsg.includes('JWT expired')) {
            useAuthStore.getState().logout()
            useAuthStore.getState().setSessionExpired(true)
          }
        },

        // Fix: auto-create conversation when receiving message from unknown sender
        onPrivateMessage: async (msg) => {
          try {
            const data: MessageDTO = JSON.parse(msg.body)
            const partnerId = data.senderId === userId ? data.receiverId : data.senderId
            const convId = makeConversationId(partnerId, false)

            // Attempt E2EE decryption for private messages
            let content = data.content
            if (content && content !== '---FILE---') {
              try {
                content = await useE2EEStore.getState().decryptFromUser(data.senderId, content)
              } catch { /* fallthrough to plaintext */ }
            }

            const decrypted: MessageDTO = { ...data, content }
            useMessageStore.getState().addMessage(convId, decrypted)

            // Fix: auto-create conversation if it doesn't exist (new chat discovery)
            const existingConv = useChatStore.getState().conversations.find(c => c.id === convId)
            if (!existingConv) {
              const preview = content === '---FILE---' ? 'Attachment' : content
              // Try cache first, then fetch
              const cached = useUserStore.getState().getUser(partnerId)
              if (cached) {
                useChatStore.getState().addOrUpdateConversation({
                  id: convId,
                  partnerId,
                  partnerName: cached.name,
                  isGroup: false,
                  lastMessage: preview,
                  lastMessageTime: data.timestamp,
                  unreadCount: 1,
                  isPinned: false,
                  isArchived: false,
                })
              } else {
                // Fetch user data, then create conversation
                useUserStore.getState().fetchUserData(partnerId).then(userData => {
                  if (userData) {
                    useChatStore.getState().addOrUpdateConversation({
                      id: convId,
                      partnerId,
                      partnerName: userData.name,
                      isGroup: false,
                      lastMessage: preview,
                      lastMessageTime: data.timestamp,
                      unreadCount: 1,
                      isPinned: false,
                      isArchived: false,
                    })
                  }
                }).catch(() => { /* ignore */ })
              }
            } else {
              useChatStore.getState().updateLastMessage(convId, content, data.timestamp, data.senderId)
            }
          } catch { /* empty */ }
        },

        onAck: (msg) => {
          try {
            const data: WSAck = JSON.parse(msg.body)
            if (data.tempId && data.status) {
              useMessageStore.getState().resolveOptimistic(
                data.tempId,
                data.status,
                data.id,
                data.fileName
                  ? {
                      content: data.content ?? '---FILE---',
                      fileName: data.fileName,
                      senderId: data.senderId,
                      receiverId: data.receiverId,
                      timestamp: data.timestamp ?? now(),
                    }
                  : undefined,
              )
            }
          } catch { /* empty */ }
        },

        // Fix: group messages sent as plaintext — E2EE removed (per-device keys break multi-user decryption)
        onGroupMessage: async (groupId, msg) => {
          try {
            const data: GroupMessageDTO = JSON.parse(msg.body)
            const convId = makeConversationId(groupId, true)

            // No E2EE for group messages — group key is per-device, other members can't decrypt
            const content = data.content
            const finalMsg: GroupMessageDTO = { ...data, content, groupId }
            useMessageStore.getState().addMessage(convId, finalMsg)

            // Fix: auto-create group conversation if missing
            const existingConv = useChatStore.getState().conversations.find(c => c.id === convId)
            if (!existingConv) {
              useChatStore.getState().addOrUpdateConversation({
                id: convId,
                partnerId: groupId,
                partnerName: `Group ${groupId}`,  // Placeholder; getMyGroups will correct this
                isGroup: true,
                lastMessage: content === '---FILE---' ? 'Attachment' : content,
                lastMessageTime: data.timestamp,
                unreadCount: 1,
                isPinned: false,
                isArchived: false,
              })
              // Fetch proper group name in background
              groupService.getMyGroups().then(groups => {
                const g = groups.find(gr => gr.id === groupId)
                if (g) {
                  useChatStore.getState().addOrUpdateConversation({
                    id: convId,
                    partnerId: groupId,
                    partnerName: g.groupName,
                    isGroup: true,
                    lastMessage: content === '---FILE---' ? 'Attachment' : content,
                    lastMessageTime: data.timestamp,
                    unreadCount: 1,
                    isPinned: false,
                    isArchived: false,
                  })
                }
              }).catch(() => { /* ignore */ })
            } else {
              useChatStore.getState().updateLastMessage(
                convId, content, data.timestamp, data.senderId,
              )
            }
          } catch { /* empty */ }
        },

        // Fix: handle group join notifications pushed by backend when user is added to a group
        onGroupJoin: (msg) => {
          try {
            const groupData = JSON.parse(msg.body) as {
              id: number; groupName: string; createdAt: string
            }
            const convId = makeConversationId(groupData.id, true)
            useChatStore.getState().addOrUpdateConversation({
              id: convId,
              partnerId: groupData.id,
              partnerName: groupData.groupName,
              isGroup: true,
              lastMessage: '',
              lastMessageTime: groupData.createdAt,
              unreadCount: 0,
              isPinned: false,
              isArchived: false,
            })
            socketService.subscribeToGroup(groupData.id)
          } catch { /* empty */ }
        },

        onStatus: (msg) => {
          try {
            const raw = msg.body
            const colonIdx = raw.lastIndexOf(':')
            if (colonIdx === -1) return
            const username = raw.slice(0, colonIdx)
            const statusStr = raw.slice(colonIdx + 1)
            if (username) {
              const isOnline = statusStr === 'true' || statusStr === 'online'
              usePresenceStore.getState().setStatus(username, isOnline)
            }
          } catch { /* empty */ }
        },
      })
    },

    disconnect: () => {
      socketService.disconnect()
      set(s => { s.status = 'disconnected' })
    },

    subscribeToGroup: (groupId) => {
      socketService.subscribeToGroup(groupId)
    },

    unsubscribeFromGroup: (groupId) => {
      socketService.unsubscribeFromGroup(groupId)
    },

    // Fix: encrypt only for private messages; group messages sent as plaintext
    sendPrivateMessage: (senderId, receiverId, content) => {
      const tempId = generateTempId()
      const optimisticMsg: MessageDTO = {
        id: -tempId,
        content,
        timestamp: now(),
        senderId,
        receiverId,
        tempId,
        fileName: null,
        status: 'pending',
      }
      const convId = makeConversationId(receiverId, false)
      useMessageStore.getState().addOptimisticMessage(convId, optimisticMsg)

      useE2EEStore.getState().encryptForUser(receiverId, content).then(encrypted => {
        try {
          socketService.sendPrivateMessage({ senderId, receiverId, content: encrypted, tempId })
        } catch {
          useMessageStore.getState().resolveOptimistic(tempId, 'failed')
        }
      }).catch(() => {
        // E2EE failed — fallback to plaintext
        try {
          socketService.sendPrivateMessage({ senderId, receiverId, content, tempId })
        } catch {
          useMessageStore.getState().resolveOptimistic(tempId, 'failed')
        }
      })

      return tempId
    },

    // Fix: no E2EE for group messages — group symmetric key is per-device, breaks all other members
    sendGroupMessage: (senderId, groupId, content) => {
      const tempId = generateTempId()
      const convId = makeConversationId(groupId, true)
      const user = useAuthStore.getState().user
      const optimisticMsg: GroupMessageDTO = {
        id: -tempId,
        content,
        timestamp: now(),
        senderName: user?.username ?? '',
        senderId,
        groupId,
        tempId,
      }
      useMessageStore.getState().addOptimisticMessage(convId, optimisticMsg)

      // Send plaintext — no group E2EE
      try {
        socketService.sendGroupMessage({ content, senderId, groupId, tempId })
      } catch {
        useMessageStore.getState().resolveOptimistic(tempId, 'failed')
      }

      return tempId
    },

    sendImage: (payload) => {
      const tempId = generateTempId()
      const convId = makeConversationId(payload.receiverId, payload.isGroup)
      const optimisticMsg: MessageDTO = {
        id: -tempId,
        content: '---FILE---',
        timestamp: now(),
        senderId: payload.userId,
        receiverId: payload.receiverId,
        tempId,
        fileName: null,
        localPreviewUrl: null,
        status: 'pending',
      }
      useMessageStore.getState().addOptimisticMessage(convId, optimisticMsg)

      try {
        socketService.sendImage({ ...payload, tempId, isGroup: String(payload.isGroup) })
      } catch {
        useMessageStore.getState().resolveOptimistic(tempId, 'failed')
      }

      return tempId
    },

    updateStatus: (userId) => {
      socketService.updateStatus(userId)
    },
  })),
)