import { cn } from '@/utils/cn'
import styles from './Badge.module.css'

interface BadgeProps {
  count?: number
  dot?: boolean
  variant?: 'default' | 'primary' | 'success' | 'error'
  className?: string
  max?: number
}

export function Badge({ count, dot, variant = 'primary', className, max = 99 }: BadgeProps) {
  if (!dot && (count === undefined || count <= 0)) return null
  const label = count !== undefined && count > max ? `${max}+` : count
  return (
    <span className={cn(styles.badge, styles[variant], dot && styles.dot, className)} aria-label={count ? `${count} unread` : undefined}>
      {!dot && label}
    </span>
  )
}