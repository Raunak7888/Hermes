import { useEffect, useRef, useCallback, useMemo } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import { AnimatePresence } from 'framer-motion'
import { useMessageStore } from '@/stores/message.store'
import { useAuthStore } from '@/stores/auth.store'
import { MessageBubble } from './MessageBubble'
import { DateSeparator } from './DateSeparator'
import { TypingIndicator } from './TypingIndicator'
import { MessageSkeleton } from '@/ui/Skeleton/Skeleton'
import { isSameDay } from '@/utils/date'
import type { MessageDTO, GroupMessageDTO } from '@/types'
import styles from './Messages.module.css'

interface MessageListProps {
  convId: string
  isGroup: boolean
  typing?: boolean
  typingName?: string
}

const EMPTY_MESSAGES: Array<MessageDTO | GroupMessageDTO> = []

export function MessageList({ convId, isGroup, typing, typingName }: MessageListProps) {
  'use no memo'

  const messages = useMessageStore(s => s.messages[convId] ?? EMPTY_MESSAGES)
  const isLoading = useMessageStore(s => s.loading[convId] ?? false)
  const userId = useAuthStore(s => s.user?.id)
  const parentRef = useRef<HTMLDivElement>(null)
  const atBottomRef = useRef(true)

  // Build display items: inject date separators
  const displayItems = useMemo(() => {
    const items: Array<
      | { type: 'date'; label: string; key: string }
      | { type: 'msg'; msg: MessageDTO | GroupMessageDTO; key: string }
    > = []

    for (let i = 0; i < messages.length; i++) {
      const msg = messages[i] as MessageDTO | GroupMessageDTO
      const prev = messages[i - 1] as MessageDTO | GroupMessageDTO | undefined

      if (!prev || !isSameDay(prev.timestamp, msg.timestamp)) {
        items.push({ type: 'date', label: msg.timestamp, key: `date_${msg.timestamp}_${i}` })
      }
      // Use tempId for negative-id optimistic messages as key
      const key = msg.id < 0 && 'tempId' in msg && msg.tempId != null
        ? `temp_${msg.tempId}`
        : `msg_${msg.id}`
      items.push({ type: 'msg', msg, key })
    }

    return items
  }, [messages])

  const virtualizer = useVirtualizer({
    count: displayItems.length,
    getScrollElement: () => parentRef.current,
    estimateSize: (i) => displayItems[i].type === 'date' ? 40 : 60,
    overscan: 10,
  })

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (atBottomRef.current && displayItems.length > 0) {
      virtualizer.scrollToIndex(displayItems.length - 1, { behavior: 'smooth' })
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [displayItems.length])

  const handleScroll = useCallback(() => {
    const el = parentRef.current
    if (!el) return
    const threshold = 100
    atBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < threshold
  }, [])

  if (isLoading && messages.length === 0) {
    return (
      <div className={styles.messageList}>
        {Array.from({ length: 8 }).map((_, i) => (
          <MessageSkeleton key={i} own={i % 3 === 0} />
        ))}
      </div>
    )
  }

  return (
    <div
      ref={parentRef}
      className={styles.messageList}
      onScroll={handleScroll}
      aria-label="Messages"
      role="log"
      aria-live="polite"
    >
      <div style={{ height: virtualizer.getTotalSize(), position: 'relative' }}>
        {virtualizer.getVirtualItems().map(vi => {
          const item = displayItems[vi.index]
          return (
            <div
              key={item.key}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                transform: `translateY(${vi.start}px)`,
              }}
              ref={virtualizer.measureElement}
              data-index={vi.index}
            >
              {item.type === 'date' ? (
                <DateSeparator timestamp={item.label} />
              ) : (
                <MessageBubble
                  msg={item.msg}
                  isOwn={'senderId' in item.msg ? item.msg.senderId === userId : false}
                  isGroup={isGroup}
                  prevMsg={vi.index > 0 && displayItems[vi.index - 1].type === 'msg'
                    ? (displayItems[vi.index - 1] as { type: 'msg'; msg: MessageDTO | GroupMessageDTO }).msg
                    : undefined}
                />
              )}
            </div>
          )
        })}
      </div>

      <AnimatePresence>
        {typing && <TypingIndicator name={typingName} />}
      </AnimatePresence>
    </div>
  )
}