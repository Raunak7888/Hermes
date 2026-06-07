import { useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useChatStore } from '@/stores/chat.store'
import { ChatItem } from './ChatItem'
import { EmptyState } from '@/ui/EmptyState/EmptyState'
import { Comment01Icon } from 'hugeicons-react'
import { chatItemVariant, staggerContainer } from '@/animations/variants'
import type { Conversation } from '@/types'
import styles from './Chat.module.css'

interface ChatListProps {
  onSelect?: () => void
}

export function ChatList({ onSelect }: ChatListProps) {
  const conversations = useChatStore((state) => state.conversations)
  const filter = useChatStore((state) => state.filter)
  const activeConvId = useChatStore((state) => state.activeConvId)
  const setActiveConv = useChatStore((state) => state.setActiveConv)

  const handleSelect = useCallback((convId: string) => {
    setActiveConv(convId)
    onSelect?.()
  }, [setActiveConv, onSelect])

  const sortedConversations = useMemo(() => {
    const filtered = conversations.filter((conversation: Conversation) => {
      if (conversation.isArchived && filter !== 'all') return false

      switch (filter) {
        case 'unread':
          return conversation.unreadCount > 0
        case 'groups':
          return conversation.isGroup
        case 'direct':
          return !conversation.isGroup
        default:
          return !conversation.isArchived || filter === 'all'
      }
    })

    return [...filtered].sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1
      return new Date(b.lastMessageTime || 0).getTime() - new Date(a.lastMessageTime || 0).getTime()
    })
  }, [conversations, filter])

  const pinned   = sortedConversations.filter(c => c.isPinned)
  const unpinned = sortedConversations.filter(c => !c.isPinned)

  if (sortedConversations.length === 0) {
    return (
      <div className={styles.emptyChats}>
        <div className={styles.emptyIcon}><Comment01Icon size={40} /></div>
        <EmptyState
          title="No conversations yet"
          description="Search for users or groups to start chatting."
        />
      </div>
    )
  }

  return (
    <motion.div
      className={styles.chatList}
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      aria-label="Conversations"
      role="list"
    >
      {pinned.length > 0 && (
        <>
          <div className={styles.sectionLabel} role="separator">Pinned</div>
          <AnimatePresence initial={false}>
            {pinned.map(conv => (
              <motion.div key={conv.id} variants={chatItemVariant} layout role="listitem">
                <ChatItem
                  conv={conv}
                  isActive={conv.id === activeConvId}
                  onSelect={handleSelect}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </>
      )}

      {unpinned.length > 0 && pinned.length > 0 && (
        <div className={styles.sectionLabel} role="separator">Recent</div>
      )}

      <AnimatePresence initial={false}>
        {unpinned.map(conv => (
          <motion.div key={conv.id} variants={chatItemVariant} layout role="listitem">
            <ChatItem
              conv={conv}
              isActive={conv.id === activeConvId}
              onSelect={handleSelect}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  )
}
