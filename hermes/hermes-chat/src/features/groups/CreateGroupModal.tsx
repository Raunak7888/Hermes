import { useState, useCallback, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { UserGroupIcon, Search01Icon, CheckmarkCircle01Icon } from 'hugeicons-react'
import { Modal } from '@/ui/Modal/Modal'
import { Input } from '@/ui/Input/Input'
import { Button } from '@/ui/Button/Button'
import { Avatar } from '@/ui/Avatar/Avatar'
import { useGroupStore } from '@/stores/group.store'
import { useAuthStore } from '@/stores/auth.store'
import { useChatStore } from '@/stores/chat.store'
import { useSocketStore } from '@/stores/socket.store'
import { useToast } from '@/hooks/useToast'
import { createGroupSchema, type CreateGroupFormData } from '@/utils/validation'
import { makeConversationId } from '@/utils/format'
import { useDebounce } from '@/hooks/useDebounce'
import type { SearchResult } from '@/types'
import styles from './Group.module.css'

interface Props {
  isOpen: boolean
  onClose: () => void
}

export function CreateGroupModal({ isOpen, onClose }: Props) {
  const [selected, setSelected] = useState<SearchResult[]>([])
  const [memberSearch, setMemberSearch] = useState('')
  const [memberResults, setMemberResults] = useState<SearchResult[]>([])
  const [searching, setSearching] = useState(false)

  const createGroup = useGroupStore((state) => state.createGroup)
  const isLoading = useGroupStore((state) => state.isLoading)
  const user = useAuthStore((state) => state.user)
  const addOrUpdateConversation = useChatStore((state) => state.addOrUpdateConversation)
  const setActiveConv = useChatStore((state) => state.setActiveConv)
  const subscribeToGroup = useSocketStore((state) => state.subscribeToGroup)
  const toast = useToast()

  const { register, handleSubmit, formState: { errors }, reset } = useForm<CreateGroupFormData>({
    resolver: zodResolver(createGroupSchema),
  })

  const debouncedQuery = useDebounce(memberSearch, 400)

  const searchMembers = useCallback(async (q: string) => {
    if (!q.trim()) { setMemberResults([]); return }
    setSearching(true)
    try {
      const { userService } = await import('@/services/user.service')
      const results = await userService.search(q)
      setMemberResults(results.filter(r => !r.isGroup && r.id !== user?.id))
    } catch { /* empty */ } finally {
      setSearching(false)
    }
  }, [user?.id])

  // FIXED: was incorrectly using useState for side effects
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    searchMembers(debouncedQuery)
  }, [debouncedQuery, searchMembers])

  // Clear state when modal closes
  useEffect(() => {
    if (!isOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelected([])
      setMemberSearch('')
      setMemberResults([])
      reset()
    }
  }, [isOpen, reset])

  const toggleMember = (r: SearchResult) => {
    setSelected(prev =>
      prev.some(s => s.id === r.id) ? prev.filter(s => s.id !== r.id) : [...prev, r],
    )
  }

  const onSubmit = async (data: CreateGroupFormData) => {
    if (!user) return
    try {
      const group = await createGroup({
        groupName: data.groupName,
        createdBy: user.id,
        memberIds: selected.map(s => s.id),
      })

      const convId = makeConversationId(group.id, true)
      addOrUpdateConversation({
        id: convId,
        partnerId: group.id,
        partnerName: group.groupName,
        isGroup: true,
        lastMessage: '',
        lastMessageTime: group.createdAt,
        unreadCount: 0,
        isPinned: false,
        isArchived: false,
      })

      // Subscribe to group WS topic immediately
      subscribeToGroup(group.id)
      setActiveConv(convId)
      toast.success(`Group "${group.groupName}" created!`)
      onClose()
    } catch (err: unknown) {
      toast.error((err as { message?: string })?.message || 'Failed to create group')
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Group" size="md">
      <div className={styles.createGroup}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className={styles.createGroupBody}>
            <Input
              label="Group Name"
              placeholder="e.g., Project Alpha"
              icon={<UserGroupIcon size={16} />}
              error={errors.groupName?.message}
              autoFocus
              {...register('groupName')}
            />

            <div className={styles.memberSearch}>
              <Input
                label="Add Members"
                placeholder="Search users..."
                icon={<Search01Icon size={16} />}
                value={memberSearch}
                onChange={e => setMemberSearch(e.target.value)}
              />

              {searching && (
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', padding: '4px 0' }}>
                  Searching...
                </div>
              )}

              {memberResults.length > 0 && (
                <ul className={styles.memberList}>
                  {memberResults.map(r => {
                    const isSelected = selected.some(s => s.id === r.id)
                    return (
                      <li key={r.id}>
                        <button
                          type="button"
                          className={`${styles.memberItem} ${isSelected ? styles.memberItemSelected : ''}`}
                          onClick={() => toggleMember(r)}
                        >
                          <Avatar name={r.name} size="sm" />
                          <span className={styles.memberName}>{r.name}</span>
                          {isSelected && <CheckmarkCircle01Icon size={16} style={{ color: 'var(--accent-blue)', marginLeft: 'auto' }} />}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>

            {selected.length > 0 && (
              <div className={styles.selectedMembers}>
                <span className={styles.selectedLabel}>{selected.length} member{selected.length > 1 ? 's' : ''} selected</span>
                <div className={styles.selectedList}>
                  {selected.map(s => (
                    <div key={s.id} className={styles.selectedChip}>
                      <Avatar name={s.name} size="xs" />
                      <span>{s.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className={styles.createGroupFooter}>
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
            <Button type="submit" loading={isLoading} disabled={selected.length === 0}>
              Create group
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  )
}