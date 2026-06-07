import { apiClient } from './api-client'
import { ENDPOINTS } from '@/constants/api'
import type { GroupDetails, CreateGroupPayload } from '@/types'

interface GroupResponseDTO {
  id: number
  groupName: string
  createdBy: number
  createdAt: string
  members: Array<{ id: number; username: string; online: boolean }>
}

function mapGroupResponseToDetails(dto: GroupResponseDTO): GroupDetails {
  return {
    id: dto.id,
    groupName: dto.groupName,
    createdBy: dto.createdBy,
    createdAt: dto.createdAt,
    members: dto.members.map(m => ({
      id: m.id,
      username: m.username,
      online: m.online,
    })),
  }
}

export const groupService = {
  create: async (payload: CreateGroupPayload): Promise<GroupDetails> => {
    const dto = await apiClient.post<GroupResponseDTO>(ENDPOINTS.CREATE_GROUP, payload)
    return mapGroupResponseToDetails(dto)
  },

  getMyGroups: async (): Promise<GroupDetails[]> => {
    const dtos = await apiClient.get<GroupResponseDTO[]>(ENDPOINTS.MY_GROUPS)
    return dtos.map(mapGroupResponseToDetails)
  },

  getGroupById: async (groupId: number): Promise<GroupDetails> => {
    const dto = await apiClient.get<GroupResponseDTO>(ENDPOINTS.GROUP_DETAILS(groupId))
    return mapGroupResponseToDetails(dto)
  },
}