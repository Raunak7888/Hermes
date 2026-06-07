import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import { groupService } from '@/services/group.service'
import type { GroupDetails, CreateGroupPayload } from '@/types'

interface GroupStore {
  groups: Record<number, GroupDetails>
  isLoading: boolean
  loadingIds: Set<number>
  error: string | null

  createGroup: (payload: CreateGroupPayload) => Promise<GroupDetails>
  fetchGroupDetails: (groupId: number) => Promise<GroupDetails | null>
  addGroup: (group: GroupDetails) => void
  getGroup: (id: number) => GroupDetails | undefined
}

export const useGroupStore = create<GroupStore>()(
  immer((set, get) => ({
    groups: {},
    isLoading: false,
    loadingIds: new Set(),
    error: null,

    createGroup: async (payload) => {
      set(s => { s.isLoading = true; s.error = null })
      try {
        const group = await groupService.create(payload)
        set(s => {
          s.groups[group.id] = group
          s.isLoading = false
        })
        return group
      } catch (err: unknown) {
        set(s => {
          s.isLoading = false
          s.error = (err as { message?: string })?.message || 'Failed to create group'
        })
        throw err
      }
    },

    fetchGroupDetails: async (groupId: number): Promise<GroupDetails | null> => {
      // Return cached if fresh enough (avoid repeat fetches)
      const cached = get().groups[groupId]
      if (cached) return cached

      if (get().loadingIds.has(groupId)) return null
      set(s => { s.loadingIds.add(groupId) })

      try {
        const group = await groupService.getGroupById(groupId)
        set(s => {
          s.groups[groupId] = group
          s.loadingIds.delete(groupId)
        })
        return group
      } catch (err: unknown) {
        set(s => {
          s.loadingIds.delete(groupId)
          s.error = (err as { message?: string })?.message || 'Failed to load group'
        })
        return null
      }
    },

    addGroup: (group) => {
      set(s => { s.groups[group.id] = group })
    },

    getGroup: (id) => get().groups[id],
  })),
)