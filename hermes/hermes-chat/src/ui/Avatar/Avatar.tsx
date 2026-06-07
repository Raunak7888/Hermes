import { useMemo } from 'react'
import { cn } from '@/utils/cn'
import { getInitials, colorFromString } from '@/utils/format'
import styles from './Avatar.module.css'

interface AvatarProps {
  name: string
  src?: string | null
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  online?: boolean
  className?: string
  onClick?: () => void
}

const SIZES = { xs: 24, sm: 32, md: 40, lg: 48, xl: 64 }

export function Avatar({ name, src, size = 'md', online, className, onClick }: AvatarProps) {
  const initials = useMemo(() => getInitials(name), [name])
  const color    = useMemo(() => colorFromString(name), [name])
  const px       = SIZES[size]

  return (
    <div
      className={cn(styles.avatar, styles[size], className)}
      style={{ width: px, height: px, cursor: onClick ? 'pointer' : 'default' }}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => e.key === 'Enter' && onClick() : undefined}
      aria-label={`${name}'s avatar`}
    >
      {src ? (
        <img src={src} alt={name} className={styles.img} />
      ) : (
        <span className={styles.initials} style={{ background: color, fontSize: px * 0.38 }}>
          {initials}
        </span>
      )}
      {online !== undefined && (
        <span
          className={cn(styles.indicator, online ? styles.online : styles.offline)}
          aria-label={online ? 'Online' : 'Offline'}
        />
      )}
    </div>
  )
}