import { apiClient } from './api-client'
import { ENDPOINTS } from '@/constants/api'
import type { User, UserDataDTO, SearchResult } from '@/types'

export const userService = {
  me: () =>
    apiClient.get<User>(ENDPOINTS.ME),

  getUserData: (userId: number) =>
    apiClient.get<UserDataDTO>(ENDPOINTS.USER_DATA, { params: { userId } }),

  search: (query: string, signal?: AbortSignal) =>
    apiClient.get<SearchResult[]>(ENDPOINTS.SEARCH, { params: { query }, signal }),
}
