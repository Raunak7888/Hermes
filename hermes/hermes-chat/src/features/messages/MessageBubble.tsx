import { useState, useCallback, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Tick01Icon, TickDouble01Icon, Clock01Icon } from 'hugeicons-react'
import { Avatar } from '@/ui/Avatar/Avatar'
import { formatMessageTime } from '@/utils/date'
import type { MessageDTO, GroupMessageDTO } from '@/types'
import { base64ToDataUrl } from '@/utils/format'
import { fileService } from '@/services/file.service'
import styles from './Messages.module.css'

interface Props {
  msg: MessageDTO | GroupMessageDTO
  isOwn: boolean
  isGroup: boolean
  prevMsg?: MessageDTO | GroupMessageDTO
}

const STORED_FILE_NAME_PATTERN = /^[a-f0-9]{32}\.[a-z]{3,4}$/i

function StatusIcon({ status }: { status?: string }) {
  if (status === 'pending') return <Clock01Icon size={11} />
  if (status === 'failed') return <span style={{ color: 'var(--error)', fontSize: 10 }}>!</span>
  if (status === 'read') return <TickDouble01Icon size={11} style={{ color: '#50e3c2' }} />
  if (status === 'sent') return <TickDouble01Icon size={11} />
  return <Tick01Icon size={11} />
}

export function MessageBubble({ msg, isOwn, isGroup, prevMsg }: Props) {
  const [imgSrc, setImgSrc] = useState<string | null>(null)
  const [imgLoading, setImgLoading] = useState(false)

  const isFile = 'content' in msg && msg.content === '---FILE---'
  const fileName = 'fileName' in msg ? (msg as MessageDTO).fileName : null
  const localPreviewUrl = 'localPreviewUrl' in msg ? (msg as MessageDTO).localPreviewUrl : null
  const status = 'status' in msg ? (msg as MessageDTO).status : undefined
  const senderName = 'senderName' in msg ? (msg as GroupMessageDTO).senderName : undefined

  const loadImage = useCallback(async () => {
    if (!fileName || imgSrc || imgLoading || !STORED_FILE_NAME_PATTERN.test(fileName)) return
    setImgLoading(true)
    try {
      const file = await fileService.getFile(fileName)
      setImgSrc(base64ToDataUrl(file.content, file.type))
    } catch {
      setImgSrc(null)
    } finally {
      setImgLoading(false)
    }
  }, [fileName, imgSrc, imgLoading])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (isFile && fileName) loadImage()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFile, fileName])

  const showAvatar = isGroup && !isOwn
  const prevSenderName = prevMsg && 'senderName' in prevMsg ? prevMsg.senderName : undefined
  const showSenderName = isGroup && !isOwn && senderName && (!prevMsg || prevSenderName !== senderName)

  const isPending = status === 'pending'

  return (
    <motion.div
      className={`${styles.messageRow} ${isOwn ? styles.messageRowOwn : ''}`}
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: isPending ? 0.6 : 1, y: 0 }}
      transition={{ duration: 0.15 }}
    >
      {showAvatar ? (
        <Avatar name={senderName || '?'} size="xs" />
      ) : isGroup && !isOwn ? (
        <div className={styles.avatarSpace} />
      ) : null}

      <div className={`w-full flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}>
        {showSenderName && senderName && (
          <div className={styles.senderName}>{senderName}</div>
        )}
        <div className={`${styles.bubble} ${isOwn ? styles.own : styles.other} ${isFile ? styles.file : ''}`}>
          {isFile ? (
            <div className={styles.imageMsg} onClick={loadImage} style={{ cursor: 'zoom-in' }}>
              {imgLoading ? (
                <div style={{ width: 240, height: 160, background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 'var(--radius-md)' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: 'var(--text-xs)' }}>Loading...</span>
                </div>
              ) : (imgSrc || localPreviewUrl) ? (
                <img src={imgSrc || localPreviewUrl || ''} alt="Image" loading="lazy" />
              ) : (
                <div style={{ width: 240, height: 80, background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 'var(--radius-md)' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: 'var(--text-xs)' }}>📎 Tap to load</span>
                </div>
              )}
            </div>
          ) : (
            <p className={styles.bubbleText}>{'content' in msg ? msg.content : ''}</p>
          )}

          <div className={styles.bubbleMeta}>
            <span className={styles.bubbleTime}>{formatMessageTime(msg.timestamp)}</span>
            {isOwn && !isFile && status !== undefined && (
              <span className={styles.statusIcon}>
                <StatusIcon status={status} />
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}