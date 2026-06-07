import { useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Cancel01Icon,
  UserIcon,
  Copy01Icon,
  Calendar01Icon,
  UserGroupIcon,
  CrownIcon,
} from 'hugeicons-react'
import { useGroupStore } from '@/stores/group.store'
import { useAuthStore } from '@/stores/auth.store'
import { usePresenceStore } from '@/stores/presence.store'
import { Avatar } from '@/ui/Avatar/Avatar'
import { Spinner } from '@/ui/Spinner/Spinner'
import { useToast } from '@/hooks/useToast'
import type { Conversation } from '@/types'
import styles from './GroupInfoPanel.module.css'
import { formatFullDate } from '@/utils/date'

interface GroupInfoPanelProps {
  conv: Conversation
  onClose: () => void
}

export function GroupInfoPanel({ conv, onClose }: GroupInfoPanelProps) {
  const fetchGroupDetails = useGroupStore(s => s.fetchGroupDetails)
  const group = useGroupStore(s => s.groups[conv.partnerId])
  const loadingIds = useGroupStore(s => s.loadingIds)
  const currentUserId = useAuthStore(s => s.user?.id)
  const isOnline = usePresenceStore(s => s.isOnline)
  const toast = useToast()

  const isLoading = loadingIds.has(conv.partnerId)

  useEffect(() => {
    fetchGroupDetails(conv.partnerId)
  }, [conv.partnerId, fetchGroupDetails])

  // Refresh when group-join events arrive (realtime member updates)
  useEffect(() => {
    // Bust the cache so next open fetches fresh data
    return () => {
      useGroupStore.setState(s => {
        delete s.groups[conv.partnerId]
      })
    }
  }, [conv.partnerId])

  const handleCopyGroupId = useCallback(() => {
    navigator.clipboard.writeText(String(conv.partnerId)).then(() => {
      toast.success('Group ID copied')
    }).catch(() => {})
  }, [conv.partnerId, toast])

  const creatorMember = group?.members.find(m => m.id === group.createdBy)

  
  return (
    <AnimatePresence>
      <motion.div
        className={styles.overlay}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.aside
        className={styles.panel}
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 260 }}
      >
        {/* Header */}
        <div className={styles.header}>
          <span className={styles.title}>Group Info</span>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
            <Cancel01Icon size={17} />
          </button>
        </div>

        {isLoading && !group ? (
          <div className={styles.loading}>
            <Spinner size="md" />
          </div>
        ) : group ? (
          <div className={styles.body}>
            {/* Group avatar + name */}
            <div className={styles.groupHeader}>
              <Avatar name={group.groupName} size="xl" src={group.avatarUrl} />
              <h2 className={styles.groupName}>{group.groupName}</h2>
              <div className={styles.groupMeta}>
                <UserGroupIcon size={13} />
                <span>{group.members.length} member{group.members.length !== 1 ? 's' : ''}</span>
              </div>
            </div>

            {/* Info rows */}
            <div className={styles.infoSection}>
              <div className={styles.infoRow}>
                <Calendar01Icon size={14} className={styles.infoIcon} />
                <div>
                  <div className={styles.infoLabel}>Created</div>
                  <div className={styles.infoValue}>{formatFullDate(group.createdAt)}</div>
                </div>
              </div>

              <div className={styles.infoRow}>
                <CrownIcon size={14} className={styles.infoIcon} />
                <div>
                  <div className={styles.infoLabel}>Admin</div>
                  <div className={styles.infoValue}>
                    {creatorMember?.username ?? `User #${group.createdBy}`}
                    {group.createdBy === currentUserId && (
                      <span className={styles.youBadge}>You</span>
                    )}
                  </div>
                </div>
              </div>

              <button className={styles.copyRow} onClick={handleCopyGroupId}>
                <Copy01Icon size={14} className={styles.infoIcon} />
                <div>
                  <div className={styles.infoLabel}>Group ID</div>
                  <div className={styles.infoValue}>#{group.id}</div>
                </div>
              </button>
            </div>

            {/* Members list */}
            <div className={styles.membersSection}>
              <div className={styles.sectionTitle}>
                Members ({group.members.length})
              </div>
              <ul className={styles.memberList} role="list">
                {group.members.map(member => {
                  const online = isOnline(member.username)
                  const isCreator = member.id === group.createdBy
                  const isMe = member.id === currentUserId
                  return (
                    <li key={member.id} className={styles.memberItem} role="listitem">
                      <Avatar
                        name={member.username}
                        size="sm"
                        online={online}
                      />
                      <div className={styles.memberInfo}>
                        <span className={styles.memberName}>
                          {member.username}
                          {isMe && <span className={styles.youBadge}>You</span>}
                        </span>
                        <span className={styles.memberRole}>
                          {isCreator ? (
                            <><CrownIcon size={10} /> Admin</>
                          ) : (
                            <><UserIcon size={10} /> Member</>
                          )}
                        </span>
                      </div>
                      <span className={`${styles.onlineStatus} ${online ? styles.online : styles.offline}`}>
                        {online ? 'Online' : 'Offline'}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
        ) : (
          <div className={styles.loading}>
            <span style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>
              Could not load group info.
            </span>
          </div>
        )}
      </motion.aside>
    </AnimatePresence>
  )
}