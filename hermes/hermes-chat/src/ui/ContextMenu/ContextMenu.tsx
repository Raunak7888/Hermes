import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { scaleIn } from '@/animations/variants'
import styles from './ContextMenu.module.css'

export interface ContextMenuItem {
  id: string
  label: string
  icon?: React.ReactNode
  danger?: boolean
  divider?: boolean
  onClick: () => void
}

interface ContextMenuProps {
  items: ContextMenuItem[]
  position: { x: number; y: number }
  isOpen: boolean
  onClose: () => void
}

export function ContextMenu({ items, position, isOpen, onClose }: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) return
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) onClose()
    }
    const keyHandler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('mousedown', handler, true)
    document.addEventListener('keydown', keyHandler)
    return () => {
      document.removeEventListener('mousedown', handler, true)
      document.removeEventListener('keydown', keyHandler)
    }
  }, [isOpen, onClose])

  // Adjust position to stay in viewport
  const style: React.CSSProperties = {
    position: 'fixed',
    top: Math.min(position.y, window.innerHeight - 250),
    left: Math.min(position.x, window.innerWidth - 180),
    zIndex: 2000,
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={menuRef}
          className={styles.menu}
          style={style}
          variants={scaleIn}
          initial="hidden"
          animate="visible"
          exit="exit"
          role="menu"
        >
          {items.map((item) => (
            item.divider ? (
              <div key={item.id} className={styles.divider} role="separator" />
            ) : (
              <button
                key={item.id}
                className={`${styles.item} ${item.danger ? styles.danger : ''}`}
                onClick={() => { item.onClick(); onClose() }}
                role="menuitem"
              >
                {item.icon && <span className={styles.itemIcon}>{item.icon}</span>}
                {item.label}
              </button>
            )
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  )
}