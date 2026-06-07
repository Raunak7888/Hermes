import { motion } from 'framer-motion'
import { typingVariant } from '@/animations/variants'
import styles from './Messages.module.css'

export function TypingIndicator({ name }: { name?: string }) {
  return (
    <motion.div
      className={styles.typingIndicator}
      variants={typingVariant}
      initial="hidden"
      animate="visible"
      exit="exit"
      aria-live="polite"
      aria-label={name ? `${name} is typing` : 'Someone is typing'}
    >
      <div className={styles.typingBubble}>
        <div className={styles.typingDot} />
        <div className={styles.typingDot} />
        <div className={styles.typingDot} />
      </div>
      {name && (
        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
          {name} is typing...
        </span>
      )}
    </motion.div>
  )
}