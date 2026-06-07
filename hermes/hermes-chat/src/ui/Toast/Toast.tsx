import { useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  CheckmarkCircle01Icon, Alert01Icon,
  InformationCircleIcon, AlertDiamondIcon, Cancel01Icon,
} from 'hugeicons-react'
import { toastVariant } from '@/animations/variants'
import type { Toast as ToastType } from '@/types'
import styles from './Toast.module.css'
import { cn } from '@/utils/cn'

const ICONS = {
  success: <CheckmarkCircle01Icon size={16} />,
  error:   <Alert01Icon size={16} />,
  info:    <InformationCircleIcon size={16} />,
  warning: <AlertDiamondIcon size={16} />,
}

interface Props {
  toast: ToastType
  onDismiss: (id: string) => void
}

export function Toast({ toast, onDismiss }: Props) {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), toast.duration ?? 3000)
    return () => clearTimeout(timer)
  }, [toast.id, toast.duration, onDismiss])

  return (
    <motion.div
      className={cn(styles.toast, styles[toast.type])}
      variants={toastVariant}
      initial="hidden"
      animate="visible"
      exit="exit"
      layout
      style={{ pointerEvents: 'auto' }}
    >
      <span className={styles.icon}>{ICONS[toast.type]}</span>
      <span className={styles.message}>{toast.message}</span>
      <button className={styles.dismiss} onClick={() => onDismiss(toast.id)} aria-label="Dismiss">
        <Cancel01Icon size={13} />
      </button>
    </motion.div>
  )
}