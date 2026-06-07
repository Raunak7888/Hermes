import { apiClient } from './api-client'
import { ENDPOINTS } from '@/constants/api'
import type { MessageDTO, GroupMessageDTO } from '@/types'

interface FetchMessagesParams {
  senderId: number
  receiverId: number
  isGroup: boolean
  days?: number
  signal?: AbortSignal
}

export const messageService = {
  fetchMessages: ({ senderId, receiverId, isGroup, days = 7, signal }: FetchMessagesParams) =>
    apiClient.get<MessageDTO[] | GroupMessageDTO[]>(ENDPOINTS.MESSAGES, {
      params: { senderId, receiverId, isGroup: Boolean(isGroup), days },
      signal,
    }),
}
