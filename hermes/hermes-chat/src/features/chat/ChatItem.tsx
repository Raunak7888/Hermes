import { useState, useCallback } from 'react'
import {
  PinIcon, ArchiveIcon, Delete01Icon,
} from 'hugeicons-react'
import { Avatar } from '@/ui/Avatar/Avatar'
import { Badge } from '@/ui/Badge/Badge'
import { ContextMenu, type ContextMenuItem } from '@/ui/ContextMenu/ContextMenu'
import { useChatStore } from '@/stores/chat.store'
import { usePresenceStore } from '@/stores/presence.store'
import type { Conversation } from '@/types'
import { formatConvoTime } from '@/utils/date'
import { truncate } from '@/utils/format'
import styles from './Chat.module.css'

interface ChatItemProps {
  conv: Conversation
  isActive: boolean
  onSelect: (id: string) => void
}

export function ChatItem({ conv, isActive, onSelect }: ChatItemProps) {
  const pinConversation = useChatStore((state) => state.pinConversation)
  const archiveConversation = useChatStore((state) => state.archiveConversation)
  const removeConversation = useChatStore((state) => state.removeConversation)
  const isOnline = usePresenceStore(s => s.isOnline(conv.partnerName))
  const [ctxMenu, setCtxMenu] = useState<{ x: number; y: number } | null>(null)

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    setCtxMenu({ x: e.clientX, y: e.clientY })
  }, [])

  const items: ContextMenuItem[] = [
    {
      id: 'pin',
      label: conv.isPinned ? 'Unpin' : 'Pin',
      icon: <PinIcon size={14} />,
      onClick: () => pinConversation(conv.id),
    },
    {
      id: 'archive',
      label: conv.isArchived ? 'Unarchive' : 'Archive',
      icon: <ArchiveIcon size={14} />,
      onClick: () => archiveConversation(conv.id),
    },
    { id: 'd', label: '', divider: true, onClick: () => {} },
    {
      id: 'delete',
      label: 'Delete',
      icon: <Delete01Icon size={14} />,
      danger: true,
      onClick: () => removeConversation(conv.id),
    },
  ]

  const previewText = conv.typing
    ? undefined
    : conv.lastMessage
      ? truncate(conv.lastMessage, 38)
      : 'No messages yet'

  return (
    <>
      <div
        className={`${styles.chatItem} ${isActive ? styles.active : ''}`}
        onClick={() => onSelect(conv.id)}
        onContextMenu={handleContextMenu}
        role="button"
        tabIndex={0}
        aria-selected={isActive}
        onKeyDown={e => e.key === 'Enter' && onSelect(conv.id)}
      >
        <Avatar
          name={conv.partnerName}
          src={conv.avatarUrl}
          size="md"
          online={!conv.isGroup ? isOnline : undefined}
        />

        <div className={styles.chatItemBody}>
          <div className={styles.chatItemTop}>
            <span className={styles.chatItemName}>{conv.partnerName}</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              {conv.isPinned && (
                <PinIcon size={11} style={{ color: 'var(--text-muted)', transform: 'rotate(45deg)' }} />
              )}
              {conv.lastMessageTime && (
                <span className={styles.chatItemTime}>
                  {formatConvoTime(conv.lastMessageTime)}
                </span>
              )}
            </div>
          </div>

          <div className={styles.chatItemBottom}>
            {conv.typing ? (
              <span className={styles.typing}>typing...</span>
            ) : (
              <span className={`${styles.chatItemPreview} ${conv.unreadCount > 0 ? styles.unread : ''}`}>
                {previewText}
              </span>
            )}
            {conv.unreadCount > 0 && (
              <Badge count={conv.unreadCount} />
            )}
          </div>
        </div>
      </div>

      <ContextMenu
        items={items}
        position={ctxMenu ?? { x: 0, y: 0 }}
        isOpen={!!ctxMenu}
        onClose={() => setCtxMenu(null)}
      />
    </>
  )
}
