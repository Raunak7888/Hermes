import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { cn } from '@/utils/cn'
import styles from './Button.module.css'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'gradient' | 'accent'
export type ButtonSize    = 'xs' | 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:  ButtonVariant
  size?:     ButtonSize
  loading?:  boolean
  icon?:     React.ReactNode
  iconRight?: React.ReactNode
  fullWidth?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(({
  variant = 'primary', size = 'md',
  loading = false, icon, iconRight,
  fullWidth = false, className, children, disabled, ...props
}, ref) => (
  <button
    ref={ref}
    className={cn(
      styles.btn, styles[variant], styles[size],
      fullWidth && styles.fullWidth,
      loading && styles.loading,
      className,
    )}
    disabled={disabled || loading}
    aria-busy={loading}
    {...props}
  >
    {loading && <span className={styles.spinner} aria-hidden />}
    {!loading && icon && <span className={styles.icon}>{icon}</span>}
    {children && <span className={styles.label}>{children}</span>}
    {!loading && iconRight && <span className={styles.iconRight}>{iconRight}</span>}
  </button>
))
Button.displayName = 'Button'