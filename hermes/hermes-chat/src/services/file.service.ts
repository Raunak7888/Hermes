import { apiClient } from './api-client'
import { ENDPOINTS } from '@/constants/api'
import type { FileDTO } from '@/types'

export const fileService = {
  getFile: (filename: string, signal?: AbortSignal) =>
    apiClient.get<FileDTO>(ENDPOINTS.FILES, { params: { filename }, signal }),
}