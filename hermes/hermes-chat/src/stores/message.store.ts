import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import { messageService } from '@/services/message.service'
import type { MessageDTO, GroupMessageDTO } from '@/types'
import { useE2EEStore, waitForE2EEInit } from './e2ee.store'

type AnyMessage = MessageDTO | GroupMessageDTO

interface MessageStore {
  messages: Record<string, AnyMessage[]>
  loading: Record<string, boolean>
  error: Record<string, string | null>
  hasMore: Record<string, boolean>

  fetchMessages: (params: {
    convId: string; senderId: number; receiverId: number; isGroup: boolean; days?: number
    signal?: AbortSignal
  }) => Promise<void>

  addMessage: (convId: string, msg: AnyMessage) => void
  addOptimisticMessage: (convId: string, msg: AnyMessage) => void
  resolveOptimistic: (
    tempId: number,
    status: string,
    realId?: number,
    patch?: Partial<MessageDTO & GroupMessageDTO>,
  ) => void
  removeMessage: (convId: string, msgId: number) => void
  clearConversation: (convId: string) => void
  clearAll: () => void
  getMessages: (convId: string) => AnyMessage[]
}

export const useMessageStore = create<MessageStore>()(
  immer((set, get) => ({
    messages: {},
    loading: {},
    error: {},
    hasMore: {},

    fetchMessages: async ({ convId, senderId, receiverId, isGroup, days = 7, signal }) => {
      const state = get()
      if (state.loading[convId]) return

      set(s => { s.loading[convId] = true; s.error[convId] = null })
      try {
        const msgs = await messageService.fetchMessages({
          senderId, receiverId, isGroup, days, signal,
        })

        // Wait for E2EE to be ready before attempting decryption
        // Prevents displaying raw ENC_V1: ciphertext to user on page load
        let e2eeReady = false
        try {
          await waitForE2EEInit(5000)
          e2eeReady = true
        } catch {
          // E2EE init timed out — messages that are encrypted will show as decryption-failed
        }

        const processed = await Promise.all(
          (msgs as AnyMessage[]).map(async (m) => {
            const content = (m as MessageDTO | GroupMessageDTO).content
            // Skip files and group messages (group E2EE is per-device, not shared)
            if (!content || content === '---FILE---' || isGroup) return m
            if (!e2eeReady) return m
            try {
              const e2ee = useE2EEStore.getState()
              const partnerId = (m as MessageDTO).senderId === senderId
                ? (m as MessageDTO).receiverId
                : (m as MessageDTO).senderId
              const decContent = await e2ee.decryptFromUser(partnerId ?? senderId, content)
              return { ...m, content: decContent }
            } catch {
              return m
            }
          })
        )

        set(s => {
          s.messages[convId] = processed.sort((a, b) =>
            new Date((a as AnyMessage).timestamp).getTime() -
            new Date((b as AnyMessage).timestamp).getTime(),
          )
          s.loading[convId] = false
          s.hasMore[convId] = days < 30
        })
      } catch (err: unknown) {
        if ((err as { message?: string })?.message === 'Request cancelled') return
        set(s => {
          s.loading[convId] = false
          s.error[convId] = (err as { message?: string })?.message || 'Failed to load'
        })
      }
    },

    addMessage: (convId, msg) => {
      set(s => {
        if (!s.messages[convId]) s.messages[convId] = []
        const msgs = s.messages[convId]

        if (msg.id > 0) {
          const realExists = msgs.some((m: AnyMessage) => m.id === msg.id)
          if (realExists) return
        }

        const msgTempId = 'tempId' in msg ? msg.tempId : null
        if (msgTempId != null) {
          const optimisticIdx = msgs.findIndex(
            (m: AnyMessage) => 'tempId' in m && m.tempId === msgTempId && m.id < 0
          )
          if (optimisticIdx !== -1) {
            msgs[optimisticIdx] = msg
            return
          }
        }

        msgs.push(msg)
      })
    },

    addOptimisticMessage: (convId, msg) => {
      set(s => {
        if (!s.messages[convId]) s.messages[convId] = []
        const tempId = 'tempId' in msg ? msg.tempId : null
        if (tempId != null) {
          const exists = s.messages[convId].some(
            (m: AnyMessage) => 'tempId' in m && m.tempId === tempId
          )
          if (exists) return
        }
        s.messages[convId].push(msg)
      })
    },

    resolveOptimistic: (tempId, status, realId, patch) => {
      set(s => {
        for (const convId of Object.keys(s.messages)) {
          const msgs = s.messages[convId]
          const idx = msgs.findIndex((m: AnyMessage) => 'tempId' in m && m.tempId === tempId)
          if (idx !== -1) {
            const msg = msgs[idx] as AnyMessage & { status?: MessageDTO['status'] }
            if ('status' in msg) msg.status = status as MessageDTO['status']
            if (realId && realId > 0) msg.id = realId
            if (patch) Object.assign(msg, patch)
            break
          }
        }
      })
    },

    removeMessage: (convId, msgId) => {
      set(s => {
        if (s.messages[convId]) {
          s.messages[convId] = s.messages[convId].filter((m: AnyMessage) => m.id !== msgId)
        }
      })
    },

    clearConversation: (convId) => {
      set(s => { delete s.messages[convId] })
    },

    clearAll: () => {
      set(s => {
        s.messages = {}
        s.loading = {}
        s.error = {}
        s.hasMore = {}
      })
    },

    getMessages: (convId) => {
      return get().messages[convId] ?? []
    },
  })),
)