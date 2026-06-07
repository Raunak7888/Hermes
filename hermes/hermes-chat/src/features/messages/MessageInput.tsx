import { useRef, useCallback, useState, useEffect } from 'react'
import { SentIcon, AttachmentIcon, HappyIcon } from 'hugeicons-react'
import EmojiPicker, { type EmojiClickData, Theme } from 'emoji-picker-react'
import { AnimatePresence, motion } from 'framer-motion'
import { useSocketStore } from '@/stores/socket.store'
import { useAuthStore } from '@/stores/auth.store'
import { useToast } from '@/hooks/useToast'
import { validateImageFile, fileToBase64 } from '@/utils/image'
import { MESSAGE_MAX_LENGTH, TYPING_TIMEOUT_MS } from '@/constants/app'
import { scaleIn } from '@/animations/variants'
import styles from './Messages.module.css'

interface Props {
  receiverId: number
  isGroup: boolean
  onTyping?: (isTyping: boolean) => void
  onEnterToSend?: boolean
}

export function MessageInput({ receiverId, isGroup, onTyping, onEnterToSend = true }: Props) {
  const [text, setText] = useState('')
  const [showEmoji, setShowEmoji] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const typingTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)
  const emojiRef = useRef<HTMLDivElement>(null)

  const user = useAuthStore((state) => state.user)
  const sendPrivateMessage = useSocketStore((state) => state.sendPrivateMessage)
  const sendGroupMessage = useSocketStore((state) => state.sendGroupMessage)
  const sendImage = useSocketStore((state) => state.sendImage)
  const toast = useToast()

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current
    if (!ta) return
    ta.style.height = 'auto'
    ta.style.height = `${Math.min(ta.scrollHeight, 120)}px`
  }, [text])

  // Close emoji picker on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (emojiRef.current && !emojiRef.current.contains(e.target as Node)) {
        setShowEmoji(false)
      }
    }
    document.addEventListener('mousedown', handler, true)
    return () => document.removeEventListener('mousedown', handler, true)
  }, [])

  const handleTyping = useCallback(() => {
    onTyping?.(true)
    if (typingTimeout.current) clearTimeout(typingTimeout.current)
    typingTimeout.current = setTimeout(() => onTyping?.(false), TYPING_TIMEOUT_MS)
  }, [onTyping])

  const handleChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value.slice(0, MESSAGE_MAX_LENGTH)
    setText(val)
    if (val) handleTyping()
  }, [handleTyping])

  const doSend = useCallback(async () => {
    const content = text.trim()
    if (!content || !user || isSending) return

    setIsSending(true)
    setText('')
    onTyping?.(false)
    if (typingTimeout.current) clearTimeout(typingTimeout.current)
    textareaRef.current?.focus()

    try {
      if (isGroup) {
        sendGroupMessage(user.id, receiverId, content)
      } else {
        sendPrivateMessage(user.id, receiverId, content)
      }
    } catch {
      setText(content)
      toast.error('Failed to send message.')
    } finally {
      setIsSending(false)
    }
  }, [text, user, isSending, isGroup, receiverId, sendPrivateMessage, sendGroupMessage, onTyping, toast])

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (onEnterToSend && e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      doSend()
    }
  }, [onEnterToSend, doSend])

  const handleEmojiClick = useCallback((data: EmojiClickData) => {
    setText(prev => (prev + data.emoji).slice(0, MESSAGE_MAX_LENGTH))
    textareaRef.current?.focus()
  }, [])

  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || !user) return

    const err = validateImageFile(file)
    if (err) { toast.error(err); return }

    try {
      const base64 = await fileToBase64(file)
      sendImage({
        file: base64,
        fileName: file.name,
        fileType: file.type,
        fileSize: String(file.size),
        userId: user.id,
        receiverId,
        isGroup,
      })
    } catch {
      toast.error('Failed to send image.')
    }
  }, [user, receiverId, isGroup, sendImage, toast])

  return (
    <div className={styles.inputArea}>
      <div className={styles.inputRow}>
        <textarea
          ref={textareaRef}
          className={styles.messageTextarea}
          placeholder="Type a message... (Shift+Enter for new line)"
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          rows={1}
          aria-label="Message input"
          aria-multiline="true"
        />

        <div className={styles.inputActions}>
          {/* Emoji picker */}
          <div style={{ position: 'relative' }} ref={emojiRef}>
            <button
              className={styles.inputActionBtn}
              onClick={() => setShowEmoji(v => !v)}
              aria-label="Emoji picker"
              type="button"
            >
              <HappyIcon size={18} />
            </button>
            <AnimatePresence>
              {showEmoji && (
                <motion.div
                  style={{ position: 'absolute', bottom: '110%', right: 0, zIndex: 500 }}
                  variants={scaleIn}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                >
                  <EmojiPicker
                    theme={Theme.DARK}
                    onEmojiClick={handleEmojiClick}
                    width={300}
                    height={360}
                    searchDisabled={false}
                    skinTonesDisabled
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* File upload */}
          <button
            className={styles.inputActionBtn}
            onClick={() => fileInputRef.current?.click()}
            aria-label="Attach image"
            type="button"
          >
            <AttachmentIcon size={18} />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/gif,image/webp"
            style={{ display: 'none' }}
            onChange={handleFileChange}
            aria-hidden
          />

          {/* Send */}
          <button
            className={styles.sendBtn}
            onClick={doSend}
            disabled={!text.trim() || isSending}
            aria-label="Send message"
            type="button"
          >
            <SentIcon size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
