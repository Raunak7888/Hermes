import { cn } from '@/utils/cn'
import styles from './Skeleton.module.css'

interface SkeletonProps {
  width?: string | number
  height?: string | number
  className?: string
  rounded?: boolean
  circle?: boolean
}

export function Skeleton({ width, height, className, rounded, circle }: SkeletonProps) {
  return (
    <span
      className={cn(
        styles.skeleton,
        rounded && styles.rounded,
        circle && styles.circle,
        className,
      )}
      style={{ width, height }}
      aria-hidden="true"
    />
  )
}

export function ChatItemSkeleton() {
  return (
    <div className={styles.chatItem}>
      <Skeleton circle width={40} height={40} />
      <div className={styles.chatItemBody}>
        <div className={styles.chatItemRow}>
          <Skeleton width={120} height={12} rounded />
          <Skeleton width={32} height={10} rounded />
        </div>
        <Skeleton width={180} height={11} rounded />
      </div>
    </div>
  )
}

export function MessageSkeleton({ own = false }: { own?: boolean }) {
  return (
    <div className={cn(styles.msgSkeleton, own && styles.msgSkeletonOwn)}>
      {!own && <Skeleton circle width={28} height={28} />}
      <div className={cn(styles.bubble, own && styles.bubbleOwn)}>
        <Skeleton width={own ? 140 : 160} height={12} rounded />
        <Skeleton width={own ? 90 : 110} height={12} rounded />
      </div>
    </div>
  )
}